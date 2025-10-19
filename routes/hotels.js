const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Get all hotels with filters
router.get('/', async (req, res) => {
  try {
    const { location, min_price, max_price, sort } = req.query;
    
    let query = 'SELECT * FROM hotels WHERE 1=1';
    const params = [];
    let paramCount = 1;

    if (location) {
      query += ` AND LOWER(location) LIKE LOWER($${paramCount})`;
      params.push(`%${location}%`);
      paramCount++;
    }

    if (min_price) {
      query += ` AND price_per_night >= $${paramCount}`;
      params.push(min_price);
      paramCount++;
    }

    if (max_price) {
      query += ` AND price_per_night <= $${paramCount}`;
      params.push(max_price);
      paramCount++;
    }

    // Sorting
    if (sort === 'price_asc') {
      query += ' ORDER BY price_per_night ASC';
    } else if (sort === 'price_desc') {
      query += ' ORDER BY price_per_night DESC';
    } else if (sort === 'rating') {
      query += ' ORDER BY rating DESC';
    } else {
      query += ' ORDER BY created_at DESC';
    }

    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching hotels:', err);
    res.status(500).json({ error: 'Failed to fetch hotels' });
  }
});

// Get hotel by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('SELECT * FROM hotels WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Hotel not found' });
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error fetching hotel:', err);
    res.status(500).json({ error: 'Failed to fetch hotel' });
  }
});

// Check availability
router.post('/:id/check-availability', async (req, res) => {
  try {
    const { id } = req.params;
    const { check_in_date, check_out_date, num_rooms } = req.body;

    // Get hotel details
    const hotelResult = await db.query('SELECT available_rooms FROM hotels WHERE id = $1', [id]);
    if (hotelResult.rows.length === 0) {
      return res.status(404).json({ error: 'Hotel not found' });
    }

    // Check existing bookings for the date range
    const bookingResult = await db.query(
      `SELECT COALESCE(SUM(num_rooms), 0) as booked_rooms 
       FROM bookings 
       WHERE hotel_id = $1 
       AND status != 'cancelled'
       AND (
         (check_in_date <= $2 AND check_out_date > $2) OR
         (check_in_date < $3 AND check_out_date >= $3) OR
         (check_in_date >= $2 AND check_out_date <= $3)
       )`,
      [id, check_in_date, check_out_date]
    );

    const availableRooms = hotelResult.rows[0].available_rooms - parseInt(bookingResult.rows[0].booked_rooms);
    const isAvailable = availableRooms >= parseInt(num_rooms);

    res.json({ 
      available: isAvailable, 
      available_rooms: Math.max(0, availableRooms)
    });
  } catch (err) {
    console.error('Error checking availability:', err);
    res.status(500).json({ error: 'Failed to check availability' });
  }
});

module.exports = router;
