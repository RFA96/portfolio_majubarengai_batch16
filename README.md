# Hotel Booking Application 🏨

## 📄 License

This project is licensed under the ISC License.

## 👥 About the Developer

**Raka Admiral Abdurrahman**

- 👨‍💻 **Current Role**: Software Engineer
- 🎓 **Program**: Maju Bareng AI Batch 16 by Hacktiv8
- 🤖 **Expertise**: Integrating Agentic AI (using Google ADK) and web applications
- ✈️ **Interests**: Travelling enthusiast, especially abroad. Plamodel builders (Gundam, LBX, Shinkalion, etc.)
- 💼 **Focus**: Building intelligent applications with AI integration

### Skills Demonstrated in This Project:
- Full-stack web development (Node.js, Express, PostgreSQL)
- AI Integration (Google Gemini AI / ADK)
- Agentic AI implementation with conversational interfaces
- Modern frontend development (Tailwind CSS, jQuery)
- Docker containerization and deployment
- RESTful API design and development
- Database design and optimization
- Responsive web design (Mobile-first approach)
- Voice recognition and synthesis integration
- Real-time search and autocomplete features
- Form validation and user experience optimization

### Project Highlights:
- ✨ Built during **Maju Bareng AI Batch 16** program
- 🎯 Portfolio project demonstrating AI integration capabilities
- 🚀 Production-ready application with Docker deployment
- 💡 Innovative use of Google Gemini AI for hotel recommendations
- 📱 Mobile-responsive design with modern UX patterns

## 🙏 Acknowledgments

### Program & Mentorship
- **Hacktiv8** - Maju Bareng AI Batch 16 program for providing the learning opportunity and guidance
- **Program Mentors & Instructors** - For their support throughout the learning journey

### Technologies & Tools
- **Express.js** - Fast, unopinionated web framework
- **PostgreSQL** - Powerful, open source object-relational database
- **Google Gemini AI** - Advanced AI for intelligent conversations
- **Tailwind CSS** - Utility-first CSS framework
- **Font Awesome** - Icon library and toolkit
- **Docker** - Containerization platform
- **jQuery** - Fast, small, feature-rich JavaScript library
- **Node.js** - JavaScript runtime for server-side development

Full-stack hotel booking application dengan Express.js, PostgreSQL, dan Google Gemini AI Chatbot.

## 🚀 Fitur Utama

### Frontend Features
- ✅ **Modern UI/UX**: Tailwind CSS dengan responsive design
- ✅ **Search & Filter System**:
  - Location autocomplete dengan keyboard navigation
  - Price range filter dengan thousand separator
  - Real-time validation dengan visual feedback
  - Sort by rating, price (ascending/descending)
- ✅ **Smart Autocomplete**: Auto-suggest untuk lokasi dan nama hotel
- ✅ **Responsive Navigation**: Hamburger menu untuk mobile dengan smooth animations
- ✅ **Mobile-First Design**: Optimized untuk semua device sizes

### AI Chatbot Features
- ✅ **Google Gemini AI Integration**: Menggunakan gemini-2.5-flash model
- ✅ **Multi-Modal Input**:
  - Text input untuk pertanyaan
  - Voice input dengan Web Speech API
  - Smart voice feedback (hanya untuk input suara)
- ✅ **Multi-Bahasa**: Toggle antara Indonesia 🇮🇩 dan English 🇬🇧
- ✅ **Markdown Rendering**: Response diformat dengan baik (bold, lists, headers)
- ✅ **Context-Aware**: Akses real-time data dari database PostgreSQL

### Backend Features
- ✅ **RESTful API**: Express.js dengan clean architecture
- ✅ **Database**: PostgreSQL dengan automated schema initialization
- ✅ **Authentication**: JWT + Session-based untuk admin panel
- ✅ **Security**: Password hashing, input validation, SQL injection protection
- ✅ **Docker Support**: Fully containerized dengan Docker Compose
- ✅ **Production Ready**: Health checks, error handling, logging

## 📋 Prerequisites

- Docker dan Docker Compose
- Node.js 18+ (untuk development tanpa Docker)
- PostgreSQL 15+ (untuk development tanpa Docker)
- Google Gemini API Key

## 🔧 Installation

### 1. Clone Repository

```bash
git clone <repository-url>
cd hotel-booking-app
```

### 2. Setup Environment Variables

```bash
cp .env.example .env
```

Edit file `.env` dan isi dengan konfigurasi Anda:

```env
# Server Configuration
PORT=3000
NODE_ENV=production

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=hotel_booking_db
DB_USER=postgres
DB_PASSWORD=your_strong_password

# Session & JWT Secrets (gunakan string random minimal 32 karakter)
SESSION_SECRET=your_session_secret_key_min_32_chars
JWT_SECRET=your_jwt_secret_key_min_32_chars

# Google Gemini API
GEMINI_API_KEY=your_gemini_api_key_here

# Admin Credentials
ADMIN_USERNAME=admin
ADMIN_PASSWORD=Admin@123456
```

### 3. Dapatkan Google Gemini API Key

1. Kunjungi [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Login dengan akun Google Anda
3. Buat API Key baru
4. Copy API Key dan paste ke `.env`

### 4. Deploy dengan Docker

```bash
# Build dan jalankan semua services
docker-compose up -d

# Cek logs
docker-compose logs -f

# Stop services
docker-compose down
```

Aplikasi akan berjalan di `http://localhost:3000`

### 5. Development tanpa Docker

```bash
# Install dependencies
npm install

# Setup database PostgreSQL secara manual
# Buat database dengan nama sesuai DB_NAME di .env

# Jalankan aplikasi
npm run dev
```

## 🎯 Penggunaan

### Akses Aplikasi

- **Homepage**: http://localhost:3000
- **Booking Page**: http://localhost:3000/booking
- **Admin Panel**: http://localhost:3000/admin

### Login Admin

Default credentials:
- Username: `admin`
- Password: `Admin@123456`

⚠️ **PENTING**: Segera ubah password default setelah login pertama!

### Fitur Search & Filter

**Location Autocomplete:**
1. Ketik nama lokasi atau hotel di search box
2. Autocomplete suggestions akan muncul otomatis
3. Gunakan keyboard (↑↓ Enter Esc) atau klik untuk select
4. Matching text di-highlight dengan warna purple

**Price Range Filter:**
1. Masukkan Min Price dan Max Price
2. Format otomatis dengan thousand separator (1.000.000)
3. Validasi otomatis: min tidak boleh > max
4. Visual feedback dengan red border untuk error

**Search Validation:**
- Semua field harus diisi (Location, Min Price, Max Price)
- Error indication dengan red border
- Auto-clear error saat mulai mengetik
- Reset button untuk clear semua filter

### Fitur Chatbot

Chatbot berada di pojok kanan bawah halaman utama:

**Input Methods:**
1. **Text Input**: Ketik pertanyaan tentang hotel
2. **Voice Input**: Klik ikon microphone 🎤 untuk berbicara
   - Voice feedback HANYA untuk input suara
   - NO voice feedback untuk input teks

**Language Support:**
- Toggle antara 🇮🇩 ID dan 🇬🇧 EN
- Context-aware responses
- Language-specific voice recognition

**Response Formatting:**
- Markdown to HTML rendering
- Bold untuk highlight penting
- Bullet lists untuk daftar
- Clean dan readable layout

**Contoh Pertanyaan:**
```
Bahasa Indonesia:
- "Cari hotel di Jakarta dengan harga di bawah 1 juta"
- "Rekomendasi hotel bintang 5 di Bali"
- "Hotel mana yang punya kolam renang?"

English:
- "Find hotels with swimming pool"
- "Recommend luxury hotels in Bali"
- "What amenities are available?"
```

## 📁 Struktur Folder

```
hotel-booking-app/
├── config/
│   └── database.js          # Konfigurasi database PostgreSQL
├── routes/
│   ├── hotels.js            # API endpoints untuk hotel
│   ├── bookings.js          # API endpoints untuk booking
│   ├── auth.js              # API endpoints untuk autentikasi
│   ├── admin.js             # API endpoints untuk admin
│   └── chatbot.js           # API endpoints untuk chatbot
├── public/
│   ├── index.html           # Halaman utama
│   ├── booking.html         # Halaman booking
│   ├── admin.html           # Halaman admin
│   └── js/
│       ├── main.js          # JavaScript halaman utama + chatbot
│       ├── booking.js       # JavaScript halaman booking
│       └── admin.js         # JavaScript halaman admin
├── server.js                # Entry point aplikasi
├── package.json             # Dependencies
├── Dockerfile               # Docker configuration
├── docker-compose.yml       # Docker Compose configuration
├── .env.example             # Template environment variables
└── README.md                # Dokumentasi
```

## 🛠️ API Endpoints

### Hotels
- `GET /api/hotels` - Get semua hotel (dengan filter)
- `GET /api/hotels/:id` - Get detail hotel
- `POST /api/hotels/:id/check-availability` - Cek ketersediaan

### Bookings
- `POST /api/bookings` - Buat booking baru
- `GET /api/bookings/:id` - Get detail booking
- `GET /api/bookings/guest/:email` - Get booking berdasarkan email
- `PATCH /api/bookings/:id/cancel` - Cancel booking

### Admin (Requires Authentication)
- `POST /api/auth/login` - Login admin
- `GET /api/admin/dashboard/stats` - Get statistik dashboard
- `GET /api/admin/bookings` - Get semua bookings
- `PATCH /api/admin/bookings/:id/status` - Update status booking
- `GET /api/admin/hotels` - Get semua hotels
- `POST /api/admin/hotels` - Tambah hotel baru
- `PUT /api/admin/hotels/:id` - Update hotel
- `DELETE /api/admin/hotels/:id` - Delete hotel

### Chatbot
- `POST /api/chatbot/chat` - Send message ke chatbot
- `POST /api/chatbot/recommend` - Get rekomendasi hotel

## 🔒 Security Features

- JWT-based authentication untuk admin
- Session management dengan express-session
- Password hashing dengan bcryptjs
- Input validation dan sanitization
- SQL injection protection dengan parameterized queries
- XSS protection
- Environment variables untuk sensitive data
- CORS configuration
- Health check endpoint

## 🎨 Technology Stack

### Frontend
- **HTML5**: Semantic markup
- **Tailwind CSS**: Utility-first CSS framework untuk styling
- **jQuery**: DOM manipulation, AJAX, dan event handling
- **Font Awesome 6**: Icon library
- **Web Speech API**: Voice recognition (Chrome/Safari)
- **Speech Synthesis API**: Text-to-speech untuk voice feedback

### Backend
- **Node.js 18**: JavaScript runtime
- **Express.js**: Web application framework
- **PostgreSQL 15**: Relational database
- **@google/genai**: Official Google Gemini AI SDK
- **bcryptjs**: Password hashing
- **jsonwebtoken**: JWT authentication
- **express-session**: Session management
- **cors**: Cross-Origin Resource Sharing
- **body-parser**: Request body parsing

### DevOps
- **Docker**: Containerization
- **Docker Compose**: Multi-container orchestration
- **Alpine Linux**: Lightweight base image

## 🗄️ Database Schema

### Hotels Table
```sql
- id (SERIAL PRIMARY KEY)
- name (VARCHAR)
- location (VARCHAR)
- description (TEXT)
- price_per_night (DECIMAL)
- rating (DECIMAL)
- amenities (TEXT[])
- image_url (TEXT)
- available_rooms (INTEGER)
- created_at (TIMESTAMP)
```

### Bookings Table
```sql
- id (SERIAL PRIMARY KEY)
- hotel_id (INTEGER FOREIGN KEY)
- guest_name (VARCHAR)
- guest_email (VARCHAR)
- guest_phone (VARCHAR)
- check_in_date (DATE)
- check_out_date (DATE)
- num_guests (INTEGER)
- num_rooms (INTEGER)
- total_price (DECIMAL)
- status (VARCHAR)
- special_requests (TEXT)
- created_at (TIMESTAMP)
```

### Admin Users Table
```sql
- id (SERIAL PRIMARY KEY)
- username (VARCHAR UNIQUE)
- password_hash (VARCHAR)
- email (VARCHAR)
- created_at (TIMESTAMP)
```

## 📊 Monitoring & Health Check

Health check endpoint tersedia di:
```
GET /health
```

Response:
```json
{
  "status": "OK",
  "timestamp": "2025-01-01T00:00:00.000Z"
}
```

## 🐛 Troubleshooting

### Database Connection Error
```bash
# Cek apakah PostgreSQL container berjalan
docker-compose ps

# Restart database container
docker-compose restart postgres

# Cek logs
docker-compose logs postgres
```

### Chatbot Tidak Merespon
- Pastikan `GEMINI_API_KEY` sudah diset dengan benar di `.env`
- Cek quota API Gemini (Free tier: 60 req/min, 1500 req/day)
- Lihat logs: `docker-compose logs app | grep chatbot`
- Test API key validity di [Google AI Studio](https://makersuite.google.com/)

### Voice Input Tidak Bekerja
- Pastikan menggunakan browser yang support (Chrome, Edge, Safari)
- Firefox tidak support Web Speech API secara default
- Pastikan microphone permission sudah diberikan
- Cek browser console untuk error messages

### Autocomplete Tidak Muncul
- Pastikan data hotels sudah ter-load di database
- Cek network tab untuk API call ke `/api/hotels`
- Clear browser cache dan refresh
- Cek console untuk JavaScript errors

### Search Validation Error
- Pastikan semua field terisi (Location, Min Price, Max Price)
- Min Price harus lebih kecil atau sama dengan Max Price
- Gunakan format angka tanpa karakter khusus
- Red border akan muncul di field yang error

### Port Already in Use
```bash
# Ubah PORT di .env file
PORT=3001

# Atau stop aplikasi yang menggunakan port 3000
lsof -ti:3000 | xargs kill -9
```

### Docker Volume Permission Issues (macOS)
```bash
# Add path ke Docker Desktop File Sharing:
# Docker Desktop > Settings > Resources > File Sharing
# Add: /Applications/XAMPP/xamppfiles/htdocs
```

## 📝 Development Tips

### Hot Reload Development
```bash
npm run dev
```

### Database Reset
```bash
# Hapus volume database
docker-compose down -v

# Start ulang
docker-compose up -d
```

### View Database
```bash
# Akses PostgreSQL container
docker exec -it hotel_booking_db psql -U postgres -d hotel_booking_db

# List tables
\dt

# Query data
SELECT * FROM hotels;

# Check hotel locations
SELECT DISTINCT location FROM hotels;
```

### Docker Commands Cheatsheet
```bash
# Start services
docker-compose up -d

# Stop services
docker-compose down

# Restart app only
docker-compose restart app

# View logs
docker-compose logs -f app

# Rebuild containers
docker-compose up -d --build

# Check container status
docker-compose ps
```

### Frontend Development
```bash
# File yang sering diubah:
# - public/index.html - Main page
# - public/js/main.js - Main JavaScript + Chatbot
# - public/js/booking.js - Booking page logic
# - public/js/admin.js - Admin panel logic

# Tips:
# - Gunakan browser DevTools untuk debugging
# - Check Console untuk JavaScript errors
# - Check Network tab untuk API calls
# - Test responsive design dengan device emulation
```

### Backend Development
```bash
# File yang sering diubah:
# - routes/*.js - API endpoints
# - config/database.js - Database config
# - server.js - Main server file

# Tips:
# - Restart container setelah ubah backend code
# - Check logs dengan: docker-compose logs app
# - Test API dengan Postman atau curl
```

## 🚀 Production Deployment

### 1. Set Environment ke Production
```env
NODE_ENV=production
```

### 2. Gunakan Strong Secrets
- Generate random string untuk SESSION_SECRET dan JWT_SECRET
- Minimum 32 karakter

### 3. Database Backup
```bash
docker exec hotel_booking_db pg_dump -U postgres hotel_booking_db > backup.sql
```

### 4. SSL/TLS
- Setup reverse proxy (nginx/apache)
- Gunakan Let's Encrypt untuk SSL certificate

### 5. Monitoring
- Setup logging service (ELK Stack, etc)
- Monitor dengan Prometheus + Grafana

## 🌐 Browser Compatibility

### Fully Supported
- ✅ **Chrome 90+**: All features termasuk voice input/output
- ✅ **Edge 90+**: All features termasuk voice input/output
- ✅ **Safari 14.1+**: All features termasuk voice input/output

### Partially Supported
- ⚠️ **Firefox 88+**: Semua fitur KECUALI voice input (Web Speech API experimental)
  - Fallback: Gunakan text input untuk chatbot

### Mobile Browsers
- ✅ **Chrome Android**: Full support
- ✅ **Safari iOS**: Full support
- ⚠️ **Firefox Mobile**: Text-only chatbot

## 📚 Additional Documentation

Untuk dokumentasi lebih detail, lihat:

- **[CHATBOT_GUIDE.md](CHATBOT_GUIDE.md)**: Complete chatbot documentation
  - Setup Google Gemini API
  - Voice input/output configuration
  - Markdown rendering implementation
  - Troubleshooting guide
  - Performance optimization
  - Security best practices

## 🎯 Key Features Implementation

### 1. Smart Search System
```javascript
// Location autocomplete dengan highlighting
// File: public/js/main.js
function displaySuggestions(matches, query) {
  const highlighted = match.replace(
    new RegExp(query, 'gi'),
    '<strong>$&</strong>'
  );
}
```

### 2. Conditional Voice Feedback
```javascript
// Voice feedback HANYA untuk voice input
// File: public/js/main.js
function sendMessage(message, isVoiceInput = false) {
  if (isVoiceInput && 'speechSynthesis' in window) {
    const utterance = new SpeechSynthesisUtterance(response);
    window.speechSynthesis.speak(utterance);
  }
}
```

### 3. Markdown-to-HTML Rendering
```javascript
// Convert Gemini markdown response ke HTML
// File: public/js/main.js
function markdownToHtml(text) {
  // Bold, italic, lists, headers, code blocks
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/^[\-\*] (.+)$/gm, '<li>• $1</li>');
  // ...
}
```

### 4. Form Validation
```javascript
// Real-time validation dengan visual feedback
// File: public/js/main.js
if (!location || !minPrice || !maxPrice) {
  $('#searchLocation').addClass('border-red-500');
  alert('Please fill in all search fields');
}
```

## 📊 Project Stats

- **Lines of Code**: ~3000+ lines
- **API Endpoints**: 15+ endpoints
- **Database Tables**: 3 tables (hotels, bookings, admin_users)
- **Pages**: 3 pages (Home, Booking, Admin)
- **JavaScript Files**: 3 files (main.js, booking.js, admin.js)
- **Route Files**: 5 files (hotels, bookings, auth, admin, chatbot)

## 🔄 Recent Updates (2025)

### Version 1.0 Features:
- ✅ Location autocomplete dengan keyboard navigation
- ✅ Price range filter dengan thousand separator
- ✅ Search validation dengan visual feedback
- ✅ Smart voice feedback (conditional)
- ✅ Markdown-to-HTML rendering untuk chatbot
- ✅ Responsive hamburger menu untuk mobile
- ✅ Proporsional grid layout untuk desktop
- ✅ Reset filter functionality
- ✅ Enhanced system prompts untuk Gemini AI
- ✅ Docker volume mounting untuk development

## 📞 Support

Untuk pertanyaan atau issue:
1. Baca dokumentasi di `CHATBOT_GUIDE.md`
2. Check troubleshooting section di atas
3. Review error logs: `docker-compose logs app`
4. Buka issue di repository ini

## 🚧 Known Limitations

- Voice input tidak support di Firefox (Web Speech API limitation)
- Gemini API free tier: 60 req/min, 1500 req/day
- Speech synthesis quality tergantung browser dan OS
- Autocomplete terbatas pada data hotels yang ada di database

## 🔮 Future Roadmap

- [ ] Conversation history untuk chatbot
- [ ] Payment integration
- [ ] Email notifications untuk booking
- [ ] Hotel image upload
- [ ] Advanced search filters (amenities, rating)
- [ ] User authentication untuk guests
- [ ] Booking history untuk guests
- [ ] Multi-language support untuk semua pages
- [ ] Real-time availability updates
- [ ] Analytics dashboard untuk admin
