# 🚀 QUICK SETUP GUIDE - Hotel Booking App

## ⚡ Instalasi Super Cepat (5 Menit)

### Prerequisites
- Docker Desktop installed
- Google Gemini API Key (gratis dari https://makersuite.google.com/app/apikey)

### Step 1: Extract File
```bash
# Extract archive
tar -xzf hotel-booking-app.tar.gz
cd hotel-booking-app
```

### Step 2: Setup Environment
```bash
# Copy .env.example ke .env
cp .env.example .env

# Edit .env dan isi GEMINI_API_KEY
nano .env  # atau gunakan text editor favorit Anda
```

**PENTING**: Edit baris ini di file .env:
```env
GEMINI_API_KEY=your_gemini_api_key_here  # <-- GANTI INI
```

### Step 3: Start Application
```bash
# Jalankan script startup
chmod +x scripts/start.sh
./scripts/start.sh

# Atau manual:
docker-compose up -d
```

### Step 4: Access Application
```
✅ Homepage:     http://localhost:3000
✅ Booking:      http://localhost:3000/booking
✅ Admin Panel:  http://localhost:3000/admin

🔑 Admin Login:
   Username: admin
   Password: Admin@123456
```

## 🎯 Testing Chatbot

1. Buka http://localhost:3000
2. Klik icon chat di pojok kanan bawah
3. Coba pertanyaan:
   - "Cari hotel di Jakarta"
   - "Rekomendasi hotel bintang 5"
   - Atau klik microphone untuk voice input

## 📁 Struktur Aplikasi

```
hotel-booking-app/
├── 📄 README.md              # Dokumentasi lengkap
├── 📄 DEPLOYMENT_GUIDE.md    # Panduan deployment production
├── 📄 CHATBOT_GUIDE.md       # Dokumentasi chatbot detail
├── 🐳 Dockerfile             # Docker configuration
├── 🐳 docker-compose.yml     # Docker Compose setup
├── ⚙️  server.js              # Entry point aplikasi
├── 📦 package.json           # Dependencies
├── 🔐 .env.example           # Template environment
├── 🔐 .env                   # Your configuration (edit this!)
│
├── 📂 config/
│   └── database.js           # PostgreSQL setup
│
├── 📂 routes/                # API Endpoints
│   ├── hotels.js            # Hotel management
│   ├── bookings.js          # Booking management
│   ├── auth.js              # Authentication
│   ├── admin.js             # Admin panel
│   └── chatbot.js           # Gemini AI chatbot
│
├── 📂 public/                # Frontend
│   ├── index.html           # Homepage
│   ├── booking.html         # Booking page
│   ├── admin.html           # Admin panel
│   └── js/
│       ├── main.js          # Main + Chatbot logic
│       ├── booking.js       # Booking page logic
│       └── admin.js         # Admin panel logic
│
└── 📂 scripts/
    └── start.sh             # Quick start script
```

## 🔧 Common Commands

```bash
# Start application
docker-compose up -d

# Stop application
docker-compose down

# View logs
docker-compose logs -f

# View app logs only
docker-compose logs -f app

# Restart application
docker-compose restart

# Rebuild after changes
docker-compose up -d --build

# Remove everything (including data!)
docker-compose down -v
```

## 🐛 Troubleshooting

### Port sudah digunakan?
```bash
# Edit .env dan ganti port
PORT=3001

# Restart
docker-compose down
docker-compose up -d
```

### Chatbot tidak merespon?
1. Pastikan GEMINI_API_KEY sudah diisi di .env
2. Check logs: `docker-compose logs app | grep -i gemini`
3. Verify API key valid di https://makersuite.google.com/

### Database error?
```bash
# Reset database
docker-compose down -v
docker-compose up -d
```

## 🎓 Tutorial Lengkap

Baca file-file berikut untuk panduan lengkap:

1. **README.md** - Dokumentasi utama aplikasi
2. **DEPLOYMENT_GUIDE.md** - Panduan deployment production
3. **CHATBOT_GUIDE.md** - Panduan chatbot & Gemini API

## 💡 Tips

1. **Ganti Password Admin**
   - Login ke http://localhost:3000/admin
   - Segera ganti password default!

2. **Generate Strong Secrets**
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
   Copy hasil ke SESSION_SECRET dan JWT_SECRET di .env

3. **Backup Database**
   ```bash
   docker exec hotel_booking_db pg_dump -U postgres hotel_booking_db > backup.sql
   ```

## 📊 Features Checklist

- ✅ Homepage dengan list hotel
- ✅ Search & filter hotel
- ✅ Booking form dengan validasi
- ✅ AI Chatbot (text & voice input)
- ✅ Multi-language (ID & EN)
- ✅ Admin dashboard
- ✅ Manage hotels & bookings
- ✅ PostgreSQL database
- ✅ Docker deployment
- ✅ Production-ready

## 🌟 Next Steps

1. Explore aplikasi di browser
2. Test semua fitur
3. Customize sesuai kebutuhan
4. Deploy ke production server
5. Setup monitoring & backup

## 📞 Need Help?

1. Check logs: `docker-compose logs -f`
2. Read documentation files
3. Verify configuration di .env
4. Test health endpoint: `curl http://localhost:3000/health`

---

**Selamat! Aplikasi Anda siap digunakan! 🎉**

Jangan lupa:
- ⭐ Star repository ini
- 📝 Baca dokumentasi lengkap
- 🔒 Ganti password default
- 💾 Setup backup reguler
