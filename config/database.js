const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

pool.on('error', (err) => {
  console.error('Unexpected database error:', err);
});

const initializeDatabase = async () => {
  const client = await pool.connect();
  try {
    // Create hotels table
    await client.query(`
      CREATE TABLE IF NOT EXISTS hotels (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        location VARCHAR(255) NOT NULL,
        description TEXT,
        price_per_night DECIMAL(10, 2) NOT NULL,
        rating DECIMAL(3, 2) DEFAULT 0,
        amenities TEXT[],
        image_url TEXT,
        available_rooms INTEGER DEFAULT 10,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create bookings table
    await client.query(`
      CREATE TABLE IF NOT EXISTS bookings (
        id SERIAL PRIMARY KEY,
        hotel_id INTEGER REFERENCES hotels(id) ON DELETE CASCADE,
        guest_name VARCHAR(255) NOT NULL,
        guest_email VARCHAR(255) NOT NULL,
        guest_phone VARCHAR(50) NOT NULL,
        check_in_date DATE NOT NULL,
        check_out_date DATE NOT NULL,
        num_guests INTEGER NOT NULL,
        num_rooms INTEGER NOT NULL DEFAULT 1,
        total_price DECIMAL(10, 2) NOT NULL,
        status VARCHAR(50) DEFAULT 'pending',
        special_requests TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create admin users table
    await client.query(`
      CREATE TABLE IF NOT EXISTS admin_users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(100) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        email VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Insert sample hotels if table is empty
    const hotelCount = await client.query('SELECT COUNT(*) FROM hotels');
    if (parseInt(hotelCount.rows[0].count) === 0) {
      await client.query(`
        INSERT INTO hotels (name, location, description, price_per_night, rating, amenities, image_url, available_rooms)
        VALUES 
        ('Grand Luxury Hotel', 'Jakarta, Indonesia', 'Hotel mewah bintang 5 di pusat kota Jakarta dengan fasilitas lengkap dan pemandangan kota yang menakjubkan.', 1500000, 4.8, 
         ARRAY['WiFi Gratis', 'Kolam Renang', 'Spa', 'Gym', 'Restoran', 'Bar', 'Parkir Gratis', 'Room Service 24 Jam'], 
         'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800', 25),
        
        ('Beach Paradise Resort', 'Bali, Indonesia', 'Resort tepi pantai dengan pemandangan laut yang indah, cocok untuk liburan romantis dan keluarga.', 2000000, 4.9,
         ARRAY['WiFi Gratis', 'Kolam Renang Infinity', 'Private Beach', 'Spa', 'Restoran', 'Water Sports', 'Kids Club'],
         'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800', 15),
        
        ('Mountain View Hotel', 'Bandung, Indonesia', 'Hotel dengan pemandangan pegunungan yang sejuk, ideal untuk retreat dan gathering.', 800000, 4.6,
         ARRAY['WiFi Gratis', 'Restoran', 'Taman', 'Meeting Room', 'Fireplace', 'Hiking Trail'],
         'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800', 30),
        
        ('City Center Hotel', 'Surabaya, Indonesia', 'Hotel strategis di pusat kota dengan akses mudah ke berbagai destinasi wisata dan bisnis.', 600000, 4.5,
         ARRAY['WiFi Gratis', 'Restoran', 'Business Center', 'Meeting Room', 'Gym', 'Laundry'],
         'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800', 40),
        
        ('Heritage Boutique Hotel', 'Yogyakarta, Indonesia', 'Hotel butik dengan nuansa tradisional Jawa, dekat dengan candi Borobudur dan Prambanan.', 900000, 4.7,
         ARRAY['WiFi Gratis', 'Restoran Tradisional', 'Spa', 'Kolam Renang', 'Tour Guide', 'Art Gallery'],
         'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800', 20),
        
        ('Business Executive Hotel', 'Jakarta, Indonesia', 'Hotel bisnis modern dengan fasilitas meeting dan conference yang lengkap.', 1200000, 4.6,
         ARRAY['WiFi Gratis', 'Business Center', 'Meeting Room', 'Gym', 'Restoran', 'Airport Shuttle'],
         'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800', 35)
      `);
    }

    // Create default admin user if not exists
    const bcrypt = require('bcryptjs');
    const adminCount = await client.query('SELECT COUNT(*) FROM admin_users');
    if (parseInt(adminCount.rows[0].count) === 0) {
      const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin@123456', 10);
      await client.query(
        'INSERT INTO admin_users (username, password_hash, email) VALUES ($1, $2, $3)',
        [process.env.ADMIN_USERNAME || 'admin', hashedPassword, 'admin@hotel.com']
      );
    }

    console.log('Database initialized successfully');
  } catch (err) {
    console.error('Error initializing database:', err);
    throw err;
  } finally {
    client.release();
  }
};

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
  initializeDatabase
};
