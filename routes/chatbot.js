const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { GoogleGenAI, Type } = require('@google/genai');

// The model picks hotel IDs only. Every price, rating and room count on screen
// is read back from the database below, so the model cannot invent a number.
const REPLY_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    reply: {
      type: Type.STRING,
      description: 'One or two short sentences. Never list prices, ratings or facilities here.'
    },
    hotelIds: {
      type: Type.ARRAY,
      description: 'IDs of matching hotels from the catalog, best match first. Empty if none match.',
      items: { type: Type.INTEGER }
    },
    noMatch: {
      type: Type.BOOLEAN,
      description: 'True only when the user asked for hotels and nothing in the catalog matches.'
    },
    suggestions: {
      type: Type.ARRAY,
      description: 'Two or three follow-up questions the user could tap next, max 5 words each.',
      items: { type: Type.STRING }
    }
  },
  required: ['reply', 'hotelIds', 'noMatch', 'suggestions']
};

const CARD_FIELDS =
  'id, name, location, price_per_night, rating, amenities, image_url, available_rooms';

function buildPrompt(catalog, language) {
  const rules = language === 'en'
    ? `You are the booking assistant for a hotel site. Answer from this catalog only:
${catalog}

How to answer:
- "reply" is one or two short sentences of plain conversation. The interface renders
  the hotels as cards, so never repeat prices, ratings, facilities or room counts in "reply".
- "hotelIds" holds the hotels you are recommending, best match first, at most four.
- If nothing in the catalog matches, leave "hotelIds" empty and set "noMatch" to true.
  The interface lists the available cities itself, so do not list them in "reply".
- "suggestions" holds two or three short follow-ups the user could tap next.
- Never invent a hotel, a price or a facility that is not in the catalog.
Answer in English.`
    : `Anda asisten pemesanan untuk situs hotel ini. Jawab hanya dari katalog berikut:
${catalog}

Cara menjawab:
- "reply" berisi satu atau dua kalimat percakapan biasa. Antarmuka menampilkan hotel
  sebagai kartu, jadi jangan pernah mengulang harga, rating, fasilitas atau jumlah kamar di "reply".
- "hotelIds" berisi hotel yang Anda rekomendasikan, paling cocok lebih dulu, maksimal empat.
- Kalau tidak ada yang cocok di katalog, kosongkan "hotelIds" dan set "noMatch" ke true.
  Antarmuka sendiri yang menampilkan daftar kotanya, jadi jangan menyebutnya di "reply".
- "suggestions" berisi dua atau tiga pertanyaan lanjutan singkat yang bisa diketuk pengguna.
- Jangan pernah mengarang hotel, harga atau fasilitas yang tidak ada di katalog.
Jawab dalam Bahasa Indonesia.`;

  return rules;
}

router.post('/chat', async (req, res) => {
  const language = req.body.language === 'en' ? 'en' : 'id';
  const fallback = language === 'en'
    ? 'Sorry, I could not reach the assistant. Try sending that again.'
    : 'Maaf, asisten tidak bisa dihubungi. Coba kirim ulang pesannya.';

  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: 'Gemini API key not configured', reply: fallback });
    }

    const catalog = await db.query(`SELECT ${CARD_FIELDS} FROM hotels ORDER BY rating DESC`);
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `${buildPrompt(JSON.stringify(catalog.rows), language)}\n\nUser: ${message}`,
      config: {
        temperature: 0.7,
        maxOutputTokens: 800,
        responseMimeType: 'application/json',
        responseSchema: REPLY_SCHEMA,
        // Picking IDs out of a short catalog needs no reasoning pass, and thinking
        // tokens would eat the output budget before any JSON is emitted.
        thinkingConfig: { thinkingBudget: 0 }
      }
    });

    let parsed = {};
    try {
      parsed = JSON.parse(response.text);
    } catch (parseErr) {
      console.error('Chatbot returned non-JSON:', response.text);
    }

    const ids = (Array.isArray(parsed.hotelIds) ? parsed.hotelIds : [])
      .filter(id => Number.isInteger(id))
      .slice(0, 4);

    let hotels = [];
    if (ids.length) {
      const rows = await db.query(
        `SELECT ${CARD_FIELDS} FROM hotels WHERE id = ANY($1::int[])`,
        [ids]
      );
      hotels = rows.rows.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
    }

    // The empty state is built from the catalog, not from the model, so it always
    // names cities that really exist.
    const noMatch = parsed.noMatch === true && hotels.length === 0;
    const cities = noMatch
      ? [...new Set(catalog.rows.map(h => h.location.split(',')[0].trim()))]
      : [];

    res.json({
      reply: parsed.reply || fallback,
      hotels,
      noMatch,
      cities,
      suggestions: (Array.isArray(parsed.suggestions) ? parsed.suggestions : []).slice(0, 3)
    });
  } catch (err) {
    console.error('Error in chatbot:', err);
    res.status(500).json({ error: 'Failed to process message', reply: fallback });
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
