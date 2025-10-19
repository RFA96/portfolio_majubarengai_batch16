const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Create booking
router.post('/', async (req, res) => {
  const client = await db.pool.connect();
  try {
    const {
      hotel_id,
      guest_name,
      guest_email,
      guest_phone,
      check_in_date,
      check_out_date,
      num_guests,
      num_rooms,
      special_requests
    } = req.body;

    // Validate required fields
    if (!hotel_id || !guest_name || !guest_email || !guest_phone || 
        !check_in_date || !check_out_date || !num_guests || !num_rooms) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    await client.query('BEGIN');

    // Check availability again
    const hotelResult = await client.query(
      'SELECT price_per_night, available_rooms FROM hotels WHERE id = $1',
      [hotel_id]
    );

    if (hotelResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Hotel not found' });
    }

    const { price_per_night, available_rooms } = hotelResult.rows[0];

    // Check existing bookings
    const bookingResult = await client.query(
      `SELECT COALESCE(SUM(num_rooms), 0) as booked_rooms 
       FROM bookings 
       WHERE hotel_id = $1 
       AND status != 'cancelled'
       AND (
         (check_in_date <= $2 AND check_out_date > $2) OR
         (check_in_date < $3 AND check_out_date >= $3) OR
         (check_in_date >= $2 AND check_out_date <= $3)
       )`,
      [hotel_id, check_in_date, check_out_date]
    );

    const availableRooms = available_rooms - parseInt(bookingResult.rows[0].booked_rooms);
    if (availableRooms < parseInt(num_rooms)) {
      await client.query('ROLLBACK');
      return res.status(400).json({ 
        error: 'Not enough rooms available',
        available_rooms: availableRooms
      });
    }

    // Calculate total price
    const checkIn = new Date(check_in_date);
    const checkOut = new Date(check_out_date);
    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
    const total_price = price_per_night * nights * num_rooms;

    // Create booking
    const result = await client.query(
      `INSERT INTO bookings 
       (hotel_id, guest_name, guest_email, guest_phone, check_in_date, check_out_date, 
        num_guests, num_rooms, total_price, special_requests, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING *`,
      [hotel_id, guest_name, guest_email, guest_phone, check_in_date, check_out_date,
       num_guests, num_rooms, total_price, special_requests, 'confirmed']
    );

    await client.query('COMMIT');

    res.status(201).json({
      message: 'Booking created successfully',
      booking: result.rows[0]
    });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Error creating booking:', err);
    res.status(500).json({ error: 'Failed to create booking' });
  } finally {
    client.release();
  }
});

// Get booking by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query(
      `SELECT b.*, h.name as hotel_name, h.location as hotel_location, h.image_url
       FROM bookings b
       JOIN hotels h ON b.hotel_id = h.id
       WHERE b.id = $1`,
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error fetching booking:', err);
    res.status(500).json({ error: 'Failed to fetch booking' });
  }
});

// Get bookings by email
router.get('/guest/:email', async (req, res) => {
  try {
    const { email } = req.params;
    const result = await db.query(
      `SELECT b.*, h.name as hotel_name, h.location as hotel_location, h.image_url
       FROM bookings b
       JOIN hotels h ON b.hotel_id = h.id
       WHERE LOWER(b.guest_email) = LOWER($1)
       ORDER BY b.created_at DESC`,
      [email]
    );
    
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching bookings:', err);
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
});

// Cancel booking
router.patch('/:id/cancel', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query(
      'UPDATE bookings SET status = $1 WHERE id = $2 RETURNING *',
      ['cancelled', id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    
    res.json({
      message: 'Booking cancelled successfully',
      booking: result.rows[0]
    });
  } catch (err) {
    console.error('Error cancelling booking:', err);
    res.status(500).json({ error: 'Failed to cancel booking' });
  }
});

module.exports = router;
