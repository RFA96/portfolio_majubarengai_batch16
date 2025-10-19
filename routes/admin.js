const express = require('express');
const router = express.Router();
const db = require('../config/database');
const authRouter = require('./auth');
const verifyToken = authRouter.verifyToken;

// Apply authentication middleware to all admin routes
router.use(verifyToken);

// Get dashboard statistics
router.get('/dashboard/stats', async (req, res) => {
  try {
    const stats = await db.query(`
      SELECT 
        (SELECT COUNT(*) FROM bookings WHERE status = 'confirmed') as total_bookings,
        (SELECT COUNT(*) FROM bookings WHERE status = 'pending') as pending_bookings,
        (SELECT COUNT(*) FROM bookings WHERE status = 'cancelled') as cancelled_bookings,
        (SELECT COUNT(*) FROM hotels) as total_hotels,
        (SELECT COALESCE(SUM(total_price), 0) FROM bookings WHERE status = 'confirmed') as total_revenue,
        (SELECT COALESCE(SUM(total_price), 0) FROM bookings 
         WHERE status = 'confirmed' 
         AND DATE_TRUNC('month', created_at) = DATE_TRUNC('month', CURRENT_DATE)) as monthly_revenue
    `);

    res.json(stats.rows[0]);
  } catch (err) {
    console.error('Error fetching stats:', err);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

// Get all bookings with filters
router.get('/bookings', async (req, res) => {
  try {
    const { status, date_from, date_to } = req.query;
    
    let query = `
      SELECT b.*, h.name as hotel_name, h.location as hotel_location
      FROM bookings b
      JOIN hotels h ON b.hotel_id = h.id
      WHERE 1=1
    `;
    const params = [];
    let paramCount = 1;

    if (status) {
      query += ` AND b.status = $${paramCount}`;
      params.push(status);
      paramCount++;
    }

    if (date_from) {
      query += ` AND b.check_in_date >= $${paramCount}`;
      params.push(date_from);
      paramCount++;
    }

    if (date_to) {
      query += ` AND b.check_out_date <= $${paramCount}`;
      params.push(date_to);
      paramCount++;
    }

    query += ' ORDER BY b.created_at DESC';

    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching bookings:', err);
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
});

// Update booking status
router.patch('/bookings/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['pending', 'confirmed', 'cancelled', 'completed'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const result = await db.query(
      'UPDATE bookings SET status = $1 WHERE id = $2 RETURNING *',
      [status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    res.json({
      message: 'Booking status updated',
      booking: result.rows[0]
    });
  } catch (err) {
    console.error('Error updating booking:', err);
    res.status(500).json({ error: 'Failed to update booking' });
  }
});

// Get all hotels
router.get('/hotels', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM hotels ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching hotels:', err);
    res.status(500).json({ error: 'Failed to fetch hotels' });
  }
});

// Add new hotel
router.post('/hotels', async (req, res) => {
  try {
    const {
      name,
      location,
      description,
      price_per_night,
      rating,
      amenities,
      image_url,
      available_rooms
    } = req.body;

    const result = await db.query(
      `INSERT INTO hotels (name, location, description, price_per_night, rating, amenities, image_url, available_rooms)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [name, location, description, price_per_night, rating || 0, amenities || [], image_url, available_rooms || 10]
    );

    res.status(201).json({
      message: 'Hotel added successfully',
      hotel: result.rows[0]
    });
  } catch (err) {
    console.error('Error adding hotel:', err);
    res.status(500).json({ error: 'Failed to add hotel' });
  }
});

// Update hotel
router.put('/hotels/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      location,
      description,
      price_per_night,
      rating,
      amenities,
      image_url,
      available_rooms
    } = req.body;

    const result = await db.query(
      `UPDATE hotels 
       SET name = $1, location = $2, description = $3, price_per_night = $4, 
           rating = $5, amenities = $6, image_url = $7, available_rooms = $8
       WHERE id = $9
       RETURNING *`,
      [name, location, description, price_per_night, rating, amenities, image_url, available_rooms, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Hotel not found' });
    }

    res.json({
      message: 'Hotel updated successfully',
      hotel: result.rows[0]
    });
  } catch (err) {
    console.error('Error updating hotel:', err);
    res.status(500).json({ error: 'Failed to update hotel' });
  }
});

// Delete hotel
router.delete('/hotels/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('DELETE FROM hotels WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Hotel not found' });
    }

    res.json({ message: 'Hotel deleted successfully' });
  } catch (err) {
    console.error('Error deleting hotel:', err);
    res.status(500).json({ error: 'Failed to delete hotel' });
  }
});

module.exports = router;
