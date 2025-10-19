const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { GoogleGenAI } = require('@google/genai');

// Chatbot endpoint
router.post('/chat', async (req, res) => {
  try {
    const { message, language = 'id' } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: 'Gemini API key not configured' });
    }

    // Get hotels data for context
    const hotelsResult = await db.query('SELECT * FROM hotels ORDER BY rating DESC LIMIT 10');
    const hotels = hotelsResult.rows;

    // Prepare context for Gemini
    const systemPrompt = language === 'en'
      ? `You are a helpful hotel booking assistant. You help users find and book hotels.
         Here are the available hotels in our system:
         ${JSON.stringify(hotels, null, 2)}

         You can help users with:
         - Finding hotels based on their preferences (location, price, amenities)
         - Providing hotel information and recommendations
         - Guiding them through the booking process
         - Answering questions about hotels and their facilities

         IMPORTANT: Format your responses clearly:
         - Use simple, natural language without excessive markdown
         - Use bullet points (-) for lists
         - Use **bold** only for hotel names or important highlights
         - Keep responses concise and easy to read
         - Avoid using ### headers unless absolutely necessary

         Be friendly, concise, and helpful. If asked to book, guide them to use the booking form on the website.
         Always respond in English.`
      : `Anda adalah asisten pemesanan hotel yang ramah. Anda membantu pengguna mencari dan memesan hotel.
         Berikut adalah hotel yang tersedia di sistem kami:
         ${JSON.stringify(hotels, null, 2)}

         Anda dapat membantu pengguna dengan:
         - Mencari hotel berdasarkan preferensi mereka (lokasi, harga, fasilitas)
         - Memberikan informasi dan rekomendasi hotel
         - Memandu mereka melalui proses pemesanan
         - Menjawab pertanyaan tentang hotel dan fasilitasnya

         PENTING: Format respons Anda dengan jelas:
         - Gunakan bahasa yang sederhana dan natural tanpa markdown berlebihan
         - Gunakan bullet points (-) untuk daftar
         - Gunakan **tebal** hanya untuk nama hotel atau highlight penting
         - Jaga respons tetap ringkas dan mudah dibaca
         - Hindari menggunakan ### header kecuali benar-benar diperlukan

         Bersikaplah ramah, ringkas, dan membantu. Jika diminta untuk memesan, arahkan mereka untuk menggunakan formulir pemesanan di website.
         Selalu jawab dalam Bahasa Indonesia.`;

    // Initialize Gemini AI
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    // Call Gemini API using official SDK
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `${systemPrompt}\n\nUser: ${message}`,
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 1000,
      }
    });

    const aiResponse = response.text ||
                       (language === 'en' ? 'Sorry, I could not generate a response.' : 'Maaf, saya tidak dapat menghasilkan respons.');

    res.json({ response: aiResponse });
  } catch (err) {
    console.error('Error in chatbot:', err);
    res.status(500).json({ 
      error: 'Failed to process message',
      response: req.body.language === 'en' 
        ? 'Sorry, I encountered an error. Please try again later.' 
        : 'Maaf, terjadi kesalahan. Silakan coba lagi nanti.'
    });
  }
});

// Get hotel recommendations
router.post('/recommend', async (req, res) => {
  try {
    const { preferences } = req.body;
    
    let query = 'SELECT * FROM hotels WHERE 1=1';
    const params = [];
    let paramCount = 1;

    if (preferences.location) {
      query += ` AND LOWER(location) LIKE LOWER($${paramCount})`;
      params.push(`%${preferences.location}%`);
      paramCount++;
    }

    if (preferences.max_price) {
      query += ` AND price_per_night <= $${paramCount}`;
      params.push(preferences.max_price);
      paramCount++;
    }

    if (preferences.min_rating) {
      query += ` AND rating >= $${paramCount}`;
      params.push(preferences.min_rating);
      paramCount++;
    }

    query += ' ORDER BY rating DESC LIMIT 5';

    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error('Error getting recommendations:', err);
    res.status(500).json({ error: 'Failed to get recommendations' });
  }
});

module.exports = router;
