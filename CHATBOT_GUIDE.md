# 🤖 Chatbot Documentation

## Overview

Aplikasi ini menggunakan **Google Gemini AI (gemini-2.5-flash)** untuk memberikan pengalaman chatbot yang intelligent dan natural dalam membantu pengguna mencari dan memesan hotel.

## Technology Stack

### Backend:
- **Node.js** dengan Express.js
- **PostgreSQL** untuk database
- **Google Gemini AI** (@google/genai SDK)
- **Docker & Docker Compose** untuk containerization
- **bcryptjs** untuk password hashing
- **jsonwebtoken** untuk authentication

### Frontend:
- **HTML5** dengan semantic markup
- **Tailwind CSS** untuk styling
- **jQuery** untuk DOM manipulation dan AJAX
- **Font Awesome** untuk icons
- **Web Speech API** untuk voice recognition
- **Speech Synthesis API** untuk text-to-speech

### APIs & Services:
- Google Gemini API (gemini-2.5-flash model)
- Web Speech API (Chrome/Safari)
- RESTful API endpoints

## Fitur Chatbot

### 1. **Multi-Modal Input**
- **Text Input**: Ketik pertanyaan langsung
- **Voice Input**: Gunakan microphone untuk berbicara
- **Speech Recognition**: Menggunakan Web Speech API
- **Smart Voice Feedback**: Text-to-speech HANYA untuk input voice (bukan text)

### 2. **Multi-Language Support**
- Bahasa Indonesia (🇮🇩 ID)
- English (🇬🇧 EN)
- Toggle mudah antar bahasa
- Context-aware responses
- Language-specific voice recognition dan synthesis

### 3. **Text-to-Speech (Conditional)**
- ✅ Voice response HANYA untuk voice input
- ❌ NO voice response untuk text input
- Natural pronunciation
- Language-specific voices (id-ID / en-US)

### 4. **Context-Aware**
- Memahami preferensi pengguna
- Mengakses data hotel real-time dari database PostgreSQL
- Memberikan rekomendasi personal
- Top 10 hotels berdasarkan rating

### 5. **Markdown-to-HTML Rendering**
- Response dari Gemini diformat dengan baik
- Support untuk **bold**, *italic*, lists, headers
- Readable dan user-friendly display
- Auto-convert markdown ke HTML dengan styling

## Setup Google Gemini API

### 1. Mendapatkan API Key

1. Kunjungi [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Login dengan akun Google Anda
3. Klik "Create API Key"
4. Copy API Key yang digenerate
5. Paste ke file `.env`:
   ```env
   GEMINI_API_KEY=your_api_key_here
   ```

### 2. Konfigurasi API

API Configuration di `routes/chatbot.js`:

```javascript
const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `${systemPrompt}\n\nUser: ${message}`,
    generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 1000,
    }
});
```

### 3. API Limits & Pricing

**Free Tier**:
- 60 requests per minute
- 1,500 requests per day
- No credit card required

**Paid Tier**: Check [Gemini Pricing](https://ai.google.dev/pricing)

## Penggunaan Chatbot

### Contoh Pertanyaan

#### Bahasa Indonesia:
```
- "Cari hotel di Jakarta dengan harga di bawah 1 juta"
- "Rekomendasi hotel bintang 5 di Bali"
- "Hotel mana yang punya kolam renang dan spa?"
- "Berapa harga hotel paling murah?"
- "Jelaskan proses booking hotel"
- "Apa saja fasilitas Grand Luxury Hotel?"
- "Cari hotel romantis untuk honeymoon"
```

#### English:
```
- "Find hotels in Bali under 1 million IDR"
- "Recommend 5-star hotels with beach access"
- "Which hotels have swimming pools?"
- "What's the cheapest hotel available?"
- "Explain the booking process"
- "Tell me about Beach Paradise Resort"
- "Find romantic hotels for couples"
```

### Flow Percakapan

```
User: "Cari hotel di Jakarta"
Bot: "Saya menemukan 2 hotel di Jakarta:

1. Grand Luxury Hotel - Rp 1.500.000/malam
   - Rating: 4.8/5
   - Fasilitas: WiFi, Pool, Spa, Gym
   
2. Business Executive Hotel - Rp 1.200.000/malam
   - Rating: 4.6/5
   - Fasilitas: Business Center, Meeting Room
   
Apakah Anda ingin informasi lebih detail tentang salah satunya?"

User: "Grand Luxury Hotel"
Bot: "Grand Luxury Hotel adalah hotel mewah bintang 5 di pusat kota Jakarta...
Untuk booking, silakan klik tombol 'Book Now' pada card hotel di halaman utama."
```

## Technical Implementation

### Frontend (main.js)

```javascript
// Initialize Speech Recognition
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
recognition = new SpeechRecognition();
recognition.continuous = false;
recognition.interimResults = false;

// Voice input handler - dengan parameter isVoiceInput
recognition.onresult = function(event) {
    const transcript = event.results[0][0].transcript;
    $('#chatInput').val(transcript);
    sendMessage(transcript, true); // Pass true untuk voice input
};

// Send message to API
function sendMessage(message, isVoiceInput = false) {
  $.ajax({
    url: '/api/chatbot/chat',
    method: 'POST',
    contentType: 'application/json',
    data: JSON.stringify({
      message: message,
      language: currentLanguage
    }),
    success: function(data) {
      // Display response dengan markdown-to-HTML
      const botBubble = `
        <div class="chat-message bot">
          <div class="chat-bubble bot">
            <div class="text-sm">${markdownToHtml(data.response)}</div>
          </div>
        </div>
      `;
      $('#chatMessages').append(botBubble);

      // Speech synthesis HANYA jika input voice
      if (isVoiceInput && 'speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(data.response);
        utterance.lang = currentLanguage === 'id' ? 'id-ID' : 'en-US';
        window.speechSynthesis.speak(utterance);
      }
    }
  });
}

// Markdown to HTML converter
function markdownToHtml(text) {
  let html = escapeHtml(text);

  // Bold, italic, headers, lists, code
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');
  html = html.replace(/^## (.+)$/gm, '<h3>$1</h3>');
  html = html.replace(/^[\-\*] (.+)$/gm, '<li>• $1</li>');
  html = html.replace(/`(.+?)`/g, '<code>$1</code>');

  return html;
}
```

### Backend (routes/chatbot.js)

```javascript
// Get top 10 hotels dari database
const hotelsResult = await db.query('SELECT * FROM hotels ORDER BY rating DESC LIMIT 10');
const hotels = hotelsResult.rows;

// System prompt dengan formatting instruction
const systemPrompt = language === 'id'
  ? `Anda adalah asisten pemesanan hotel yang ramah...
     Berikut adalah hotel yang tersedia:
     ${JSON.stringify(hotels, null, 2)}

     PENTING: Format respons Anda dengan jelas:
     - Gunakan bahasa yang sederhana dan natural tanpa markdown berlebihan
     - Gunakan bullet points (-) untuk daftar
     - Gunakan **tebal** hanya untuk nama hotel atau highlight penting
     - Jaga respons tetap ringkas dan mudah dibaca
     - Hindari menggunakan ### header kecuali benar-benar diperlukan

     Selalu jawab dalam Bahasa Indonesia.`
  : `You are a helpful hotel booking assistant...
     IMPORTANT: Format your responses clearly:
     - Use simple, natural language without excessive markdown
     - Use bullet points (-) for lists
     - Use **bold** only for hotel names or important highlights
     - Keep responses concise and easy to read

     Always respond in English.`;

// Initialize Gemini AI dengan official SDK
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Call Gemini API
const response = await ai.models.generateContent({
  model: 'gemini-2.5-flash',
  contents: `${systemPrompt}\n\nUser: ${message}`,
  generationConfig: {
    temperature: 0.7,
    maxOutputTokens: 1000,
  }
});

const aiResponse = response.text;
res.json({ response: aiResponse });
```

## Browser Compatibility

### Web Speech API Support:
- ✅ Chrome 25+
- ✅ Edge 79+
- ✅ Safari 14.1+
- ❌ Firefox (experimental)

### Fallback:
Jika browser tidak support voice input, tombol microphone akan menampilkan alert dan user dapat menggunakan text input.

## Customization

### 1. Mengubah Temperature (Kreativitas)

File: `routes/chatbot.js`
```javascript
generationConfig: {
  temperature: 0.7  // 0 = Conservative, 1 = Creative
}
```

### 2. Mengubah Max Response Length

```javascript
generationConfig: {
  maxOutputTokens: 1000  // Increase untuk response lebih panjang
}
```

### 3. Menambah Context

```javascript
const systemPrompt = language === 'en' 
  ? `You are a helpful hotel booking assistant.
     Current promotions: ${promotions}
     Current user preferences: ${userPreferences}
     ...`
  : `...`;
```

### 4. Custom Styling

File: `public/index.html` (dalam tag `<style>`)

```css
.chatbot-window {
  width: 380px;        /* Lebar chatbot */
  height: 500px;       /* Tinggi chatbot */
  bottom: 90px;        /* Posisi dari bawah */
  right: 20px;         /* Posisi dari kanan */
}

.chat-bubble.bot {
  background: white;   /* Warna bubble bot */
  border: 1px solid #e5e7eb;
}

.chat-bubble.user {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

/* Styling untuk formatted content */
.chat-bubble strong {
  font-weight: 600;
  color: #374151;
}

.chat-bubble ul {
  list-style: none;
  padding-left: 0;
}

.chat-bubble li {
  margin: 4px 0;
}

.chat-bubble p {
  margin: 0;
}

.chat-bubble p + p {
  margin-top: 8px;
}
```

## Error Handling

### Common Errors & Solutions

#### 1. "Gemini API key not configured"
```bash
# Solution: Set GEMINI_API_KEY di .env
GEMINI_API_KEY=your_actual_api_key
```

#### 2. "Failed to get response from Gemini API"
```bash
# Check API quota
# Cek logs: docker-compose logs app
# Verify API key valid
```

#### 3. "Browser does not support voice input"
```javascript
// Fallback sudah implemented
// User akan diarahkan ke text input
```

#### 4. Rate Limit Exceeded
```
Error: 429 Too Many Requests

Solution:
- Wait 1 minute
- Upgrade to paid tier
- Implement request queuing
```

## Performance Optimization

### 1. Caching Responses

```javascript
// Add simple cache
const responseCache = new Map();

function getCachedOrFetch(message) {
  if (responseCache.has(message)) {
    return responseCache.get(message);
  }
  
  const response = await fetchFromGemini(message);
  responseCache.set(message, response);
  return response;
}
```

### 2. Debouncing

```javascript
// Prevent rapid requests
let debounceTimer;
function sendMessage(message) {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    actualSendMessage(message);
  }, 500);
}
```

### 3. Request Queue

```javascript
// Queue requests during rate limit
const requestQueue = [];
let isProcessing = false;

async function processQueue() {
  if (isProcessing || requestQueue.length === 0) return;
  
  isProcessing = true;
  const request = requestQueue.shift();
  await handleRequest(request);
  isProcessing = false;
  
  setTimeout(processQueue, 1000); // Rate limit: 1 req/sec
}
```

## Analytics & Monitoring

### Track Chatbot Usage

Add to `routes/chatbot.js`:

```javascript
// Log chatbot interactions
const logChatInteraction = async (message, response, language) => {
  await db.query(
    'INSERT INTO chat_logs (message, response, language, timestamp) VALUES ($1, $2, $3, NOW())',
    [message, response, language]
  );
};
```

### Metrics to Track:
- Number of messages per day
- Average response time
- Most common queries
- Language preferences
- Error rates
- User satisfaction

## Security Considerations

### 1. Input Validation
```javascript
// Sanitize user input
const sanitizedMessage = message
  .trim()
  .substring(0, 1000)  // Max length
  .replace(/[<>]/g, '');  // Remove HTML tags
```

### 2. Rate Limiting
```javascript
// Limit requests per IP
const rateLimit = require('express-rate-limit');

const chatbotLimiter = rateLimit({
  windowMs: 60 * 1000,  // 1 minute
  max: 10               // 10 requests per minute
});

router.post('/chat', chatbotLimiter, async (req, res) => {
  // ...
});
```

### 3. API Key Protection
```javascript
// Never expose API key to frontend
// Always call from backend
// Use environment variables
```

## Recent Updates & Improvements

### ✅ Implemented Features (2025):

1. **Smart Voice Feedback**
   - Voice response HANYA untuk voice input
   - Tidak ada voice feedback untuk text input
   - Improved UX berdasarkan input method

2. **Markdown-to-HTML Rendering**
   - Auto-convert markdown formatting ke HTML
   - Support bold, italic, lists, headers, code blocks
   - Styling yang konsisten dan readable
   - Prevent XSS dengan HTML escaping

3. **Enhanced System Prompts**
   - Instruksi formatting untuk response yang lebih clean
   - Minimal markdown usage
   - Focus pada bullet points dan bold highlights
   - Language-specific instructions

4. **Official Google AI SDK**
   - Menggunakan `@google/genai` package
   - Lebih reliable dan maintainable
   - Better error handling
   - Type safety

## Future Enhancements

### Possible Improvements:
1. **Memory/Context**
   - Remember conversation history
   - User preferences persistence
   - Session management
   - Multi-turn conversations

2. **Advanced Features**
   - Image upload for visual search
   - Real-time booking through chatbot
   - Payment integration
   - Booking confirmation via chat

3. **Personalization**
   - User profiles
   - Booking history context
   - Personalized recommendations
   - Learning user preferences

4. **Analytics Dashboard**
   - Chatbot performance metrics
   - Popular queries tracking
   - User satisfaction scores
   - Response time monitoring

## Additional Features

### Search & Filter System

#### 1. **Location Autocomplete**
- Auto-suggest saat mengetik lokasi atau nama hotel
- Keyboard navigation (Arrow Up/Down, Enter, Escape)
- Click to select suggestion
- Highlighting matching text
- Maximum 8 suggestions untuk performa optimal
- Data diambil dari database hotels real-time

```javascript
// Load locations
function loadLocations() {
  $.ajax({
    url: '/api/hotels',
    method: 'GET',
    success: function(hotels) {
      const locations = new Set();
      hotels.forEach(hotel => {
        locations.add(hotel.location);
        locations.add(hotel.name);
      });
      allLocations = Array.from(locations).sort();
    }
  });
}
```

#### 2. **Price Range Filter**
- Min dan Max price dengan separator "-"
- Auto-format thousand separator (Indonesian format: 1.000.000)
- Real-time formatting saat mengetik
- Validasi range (min tidak boleh > max)

#### 3. **Search Validation**
- Semua field harus diisi (Location, Min Price, Max Price)
- Visual feedback dengan red border untuk field kosong
- Alert message untuk user guidance
- Price range validation
- Auto-remove error saat mulai mengetik

```javascript
// Search dengan validasi
$('#searchBtn').click(function() {
  const location = $('#searchLocation').val().trim();
  const minPrice = $('#searchMinPrice').val().trim();
  const maxPrice = $('#searchMaxPrice').val().trim();

  // Validation
  if (!location || !minPrice || !maxPrice) {
    // Highlight empty fields
    if (!location) $('#searchLocation').addClass('border-red-500');
    if (!minPrice) $('#searchMinPrice').addClass('border-red-500');
    if (!maxPrice) $('#searchMaxPrice').addClass('border-red-500');

    alert('Please fill in all search fields');
    return;
  }

  // Price range validation
  if (parseInt(minPrice.replace(/\./g, '')) > parseInt(maxPrice.replace(/\./g, ''))) {
    alert('Minimum price cannot be greater than maximum price');
    return;
  }

  loadHotels(filters);
});
```

#### 4. **Reset Filters**
- Single click untuk clear semua filter
- Icon-only button untuk UI yang clean
- Reset semua error states
- Reload hotels tanpa filter

#### 5. **Sort Options**
- Sort by Rating
- Sort by Price (Low to High)
- Sort by Price (High to Low)
- Maintain filter state saat sorting

### Responsive Design

- **Mobile**: Stack layout dengan hamburger menu
- **Tablet**: Optimized grid layout
- **Desktop**: Full 12-column grid system
  - Location: 4 columns (33.3%)
  - Price Range: 5 columns (41.7%)
  - Buttons: 3 columns (25%)
- Hamburger menu dengan toggle animation (bars ↔ times)
- Mobile menu dengan smooth transitions

## Testing

### Unit Tests
```javascript
// Test chatbot endpoint
describe('Chatbot API', () => {
  it('should return response for valid message', async () => {
    const response = await request(app)
      .post('/api/chatbot/chat')
      .send({ message: 'Hello', language: 'en' });
    
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('response');
  });
});
```

### Manual Testing Checklist:

#### Chatbot Features:
- [ ] Text input works
- [ ] Voice input works
- [ ] Voice feedback HANYA untuk voice input (bukan text)
- [ ] Language toggle works (ID ↔ EN)
- [ ] Responses are relevant dan formatted dengan baik
- [ ] Markdown rendering works (bold, lists, etc)
- [ ] Speech synthesis works dengan language yang benar
- [ ] Error handling works
- [ ] Mobile responsive chatbot window

#### Search & Filter Features:
- [ ] Location autocomplete works
- [ ] Keyboard navigation di autocomplete (↑↓ Enter Esc)
- [ ] Price formatting dengan thousand separator
- [ ] Search validation untuk empty fields
- [ ] Price range validation (min <= max)
- [ ] Red border muncul untuk field error
- [ ] Red border hilang saat mulai ketik
- [ ] Reset button clear semua fields
- [ ] Sort buttons berfungsi dengan benar

#### Responsive Design:
- [ ] Mobile: Hamburger menu works
- [ ] Mobile: Menu toggle animation smooth
- [ ] Tablet: Layout proporsional
- [ ] Desktop: Grid layout seimbang (4:5:3)
- [ ] All breakpoints tested

#### Performance:
- [ ] Page load time < 3s
- [ ] Autocomplete responsive
- [ ] Chatbot response time acceptable
- [ ] No memory leaks
- [ ] Smooth animations

## Troubleshooting

### Chatbot tidak merespon:
```bash
# 1. Check logs
docker-compose logs app | grep chatbot

# 2. Verify API key
echo $GEMINI_API_KEY

# 3. Test API directly
curl -X POST "https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=YOUR_KEY" \
  -H "Content-Type: application/json" \
  -d '{"contents":[{"parts":[{"text":"Hello"}]}]}'
```

### Voice input tidak bekerja:
```javascript
// Check browser support
if ('webkitSpeechRecognition' in window) {
  console.log('Speech Recognition supported');
} else {
  console.log('Speech Recognition NOT supported');
  // Use text input only
}
```

## Resources

- [Google Gemini API Documentation](https://ai.google.dev/docs)
- [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API)
- [Speech Synthesis API](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis)

## Support

Untuk pertanyaan tentang chatbot:
1. Check documentation
2. Review error logs
3. Test API key validity
4. Contact support team

---

**Happy Chatting! 🤖💬**
