# 📸 Visual Installation Guide

## Step-by-Step dengan Screenshots

### 📦 Step 1: Extract File

```bash
tar -xzf hotel-booking-app.tar.gz
cd hotel-booking-app
```

Anda akan melihat struktur folder seperti ini:
```
hotel-booking-app/
├── 📄 QUICK_START.md
├── 📄 README.md
├── 📄 DEPLOYMENT_GUIDE.md
├── 📄 CHATBOT_GUIDE.md
├── 🐳 Dockerfile
├── 🐳 docker-compose.yml
├── 📦 package.json
├── ⚙️  server.js
├── 🔐 .env.example
├── 📂 config/
├── 📂 routes/
├── 📂 public/
└── 📂 scripts/
```

---

### 🔑 Step 2: Dapatkan Google Gemini API Key

#### 2.1. Buka Browser
Kunjungi: **https://aistudio.google.com/**

#### 2.2. Login Google
- Gunakan akun Google Anda
- Jika belum punya, buat akun Google gratis

#### 2.3. Create API Key
- Klik tombol **"Create API Key"**
- Pilih project (atau buat baru)
- API Key akan muncul

#### 2.4. Copy API Key
```
Example API Key:
AIzaSyC1234567890abcdefghijklmnopqrstuv
```
⚠️ **SIMPAN API KEY INI!** Anda akan memerlukannya di step berikutnya.

---

### ⚙️ Step 3: Setup Configuration File

#### 3.1. Copy .env.example
```bash
cp .env.example .env
```

#### 3.2. Edit .env
Buka file `.env` dengan text editor favorit:
```bash
nano .env
# atau
vim .env
# atau gunakan VS Code, Notepad++, dll
```

#### 3.3. Isi Configuration
Edit bagian ini di file `.env`:

```env
# ✅ WAJIB DIISI - Paste API Key Anda di sini
GEMINI_API_KEY=AIzaSyC1234567890abcdefghijklmnopqrstuv

# ⚠️ RECOMMENDED - Ganti password database
DB_PASSWORD=postgres123  # Ganti dengan password kuat

# ⚠️ RECOMMENDED - Generate random secrets
SESSION_SECRET=my_super_secret_session_key_min_32_characters_long
JWT_SECRET=my_super_secret_jwt_key_min_32_characters_long

# ⚠️ WAJIB GANTI - Admin password default
ADMIN_PASSWORD=Admin@123456  # Ganti setelah login pertama
```

#### 3.4. Generate Strong Secrets (Optional tapi Recommended)
```bash
# Generate random string untuk SESSION_SECRET
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
# Output: abc123def456... (copy ini ke SESSION_SECRET)

# Generate random string untuk JWT_SECRET
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
# Output: xyz789uvw012... (copy ini ke JWT_SECRET)
```

#### 3.5. Save File
- Simpan file `.env`
- Pastikan GEMINI_API_KEY sudah terisi

---

### 🐳 Step 4: Start Application dengan Docker

#### 4.1. Pastikan Docker Running
```bash
# Check Docker status
docker --version
docker-compose --version

# Start Docker Desktop jika belum running
```

#### 4.2. Start Aplikasi
**Option A - Menggunakan Script:**
```bash
chmod +x scripts/start.sh
./scripts/start.sh
```

**Option B - Manual:**
```bash
docker-compose up -d
```

#### 4.3. Verifikasi Containers Running
```bash
docker-compose ps
```

Output yang diharapkan:
```
NAME                    STATUS              PORTS
hotel_booking_app       Up                  0.0.0.0:3000->3000/tcp
hotel_booking_db        Up (healthy)        0.0.0.0:5432->5432/tcp
```

#### 4.4. Check Logs (Optional)
```bash
# View all logs
docker-compose logs -f

# View app logs only
docker-compose logs -f app

# Exit logs: Ctrl+C
```

---

### 🌐 Step 5: Access Aplikasi

#### 5.1. Open Browser
Buka browser favorit Anda (Chrome, Firefox, Safari, Edge)

#### 5.2. Access Homepage
URL: **http://localhost:3000**

Yang akan Anda lihat:
- ✅ Header dengan logo "HotelBooking"
- ✅ Hero section dengan search bar
- ✅ Grid hotel cards dengan images
- ✅ Chatbot button di pojok kanan bawah (icon comment)

#### 5.3. Test Search & Filter Features
1. **Location Autocomplete**:
   - Ketik nama lokasi di search bar (misal: "Jakarta")
   - Autocomplete suggestions akan muncul
   - Gunakan arrow keys (↑↓) untuk navigate
   - Press Enter atau klik untuk select

2. **Price Range Filter**:
   - Masukkan Min Price: 500000
   - Masukkan Max Price: 2000000
   - Format otomatis dengan thousand separator (500.000)

3. **Search Validation**:
   - Coba klik Search tanpa mengisi semua field
   - Red border akan muncul pada field yang kosong
   - Alert message akan muncul
   - Isi semua field dan coba search lagi

4. **Reset Filter**:
   - Klik icon reset (↻) untuk clear semua filter
   - Semua field akan kosong dan hotel list akan refresh

#### 5.4. Test Chatbot
1. **Klik icon chatbot** di pojok kanan bawah
2. Window chatbot akan muncul
3. **Coba kirim pesan text**: "Cari hotel di Jakarta"
4. Bot akan merespon dengan **formatted response** (bold, lists)
5. **Test voice input**:
   - Klik icon microphone 🎤
   - Berbicara dengan jelas
   - Bot akan merespon dengan **voice feedback**
6. **Test text input**:
   - Ketik pertanyaan
   - Bot akan merespon **tanpa voice feedback**
7. **Toggle language**: Klik 🇮🇩 ID atau 🇬🇧 EN untuk switch language

#### 5.5. Test Responsive Design
1. **Desktop View**:
   - Search form dalam 1 row dengan proporsi seimbang
   - Hamburger menu tidak terlihat
   - Full navigation menu visible

2. **Mobile View** (resize browser atau gunakan DevTools):
   - Hamburger menu icon (☰) muncul di header
   - Klik hamburger menu untuk toggle navigation
   - Icon berubah menjadi (×) saat menu terbuka
   - Search form menjadi stack (vertical)
   - Hotel cards full-width

#### 5.6. Test Booking
1. **Klik "Book Now"** pada salah satu hotel card
2. Anda akan diarahkan ke: **http://localhost:3000/booking**
3. Form booking akan muncul dengan info hotel
4. **Isi form**:
   - Guest Name: John Doe
   - Email: john@example.com
   - Phone: 08123456789
   - Check-in: [pilih tanggal]
   - Check-out: [pilih tanggal setelah check-in]
   - Number of Guests: 2
   - Number of Rooms: 1
5. **Submit booking**
6. Modal konfirmasi akan muncul dengan Booking ID

#### 5.7. Access Admin Panel
URL: **http://localhost:3000/admin**

**Login:**
- Username: `admin`
- Password: `Admin@123456`

**Setelah login, Anda akan melihat:**
- ✅ Statistics cards (bookings, hotels, revenue)
- ✅ Tab "Bookings" dan "Hotels"
- ✅ Table bookings dengan filter
- ✅ Button untuk add/edit/delete hotels

---

### ✅ Step 6: Verification Checklist

Pastikan semua ini berfungsi:

#### Homepage (http://localhost:3000)
- [ ] Hotels tampil dengan gambar
- [ ] Search bar berfungsi
- [ ] Location autocomplete muncul saat mengetik
- [ ] Autocomplete keyboard navigation (↑↓ Enter Esc) works
- [ ] Price filter dengan thousand separator
- [ ] Search validation dengan red border untuk field kosong
- [ ] Price range validation (min <= max)
- [ ] Reset button clear semua filter
- [ ] Sort buttons berfungsi (rating, price asc/desc)
- [ ] Chatbot button muncul

#### Responsive Design
- [ ] Hamburger menu muncul di mobile
- [ ] Menu toggle animation (bars ↔ times)
- [ ] Search form stack di mobile
- [ ] Desktop layout proporsional (4:5:3)
- [ ] Hotel cards responsive

#### Chatbot
- [ ] Window chatbot terbuka
- [ ] Bisa mengirim pesan text
- [ ] Bot merespon dengan formatted response (bold, lists)
- [ ] Voice input berfungsi (jika browser support)
- [ ] Voice feedback HANYA untuk voice input
- [ ] NO voice feedback untuk text input
- [ ] Language toggle berfungsi (ID ↔ EN)
- [ ] Markdown rendering works

#### Booking Page (http://localhost:3000/booking)
- [ ] Hotel info tampil
- [ ] Form bisa diisi
- [ ] Date picker berfungsi
- [ ] Price calculation otomatis
- [ ] Submit booking berhasil
- [ ] Confirmation modal muncul

#### Admin Panel (http://localhost:3000/admin)
- [ ] Login berhasil
- [ ] Dashboard statistics tampil
- [ ] Bookings table tampil
- [ ] Bisa filter bookings
- [ ] Bisa update booking status
- [ ] Bisa view hotels
- [ ] Bisa add hotel baru
- [ ] Bisa edit hotel
- [ ] Bisa delete hotel

---

### 🎯 Step 7: Customize (Optional)

#### 7.1. Ubah Admin Password
1. Login ke admin panel
2. (Saat ini belum ada menu change password di UI)
3. Untuk production, tambahkan fitur change password

#### 7.2. Tambah Hotel Baru
1. Login ke admin panel
2. Klik tab "Hotels"
3. Klik "Add New Hotel"
4. Isi form hotel
5. Save

#### 7.3. Manage Bookings
1. Tab "Bookings"
2. Filter by status
3. Update status menggunakan dropdown

---

### 🛑 Step 8: Stop Application

Ketika selesai testing:

```bash
# Stop containers
docker-compose down

# Stop dan remove volumes (reset database)
docker-compose down -v

# View running containers
docker ps
```

---

### 🚀 Step 9: Production Deployment

Untuk deploy ke production server:

1. **Baca file DEPLOYMENT_GUIDE.md**
2. **Setup server** (VPS/Cloud)
3. **Install Docker**
4. **Clone repository**
5. **Setup environment**
6. **Configure nginx** reverse proxy
7. **Setup SSL** dengan Let's Encrypt
8. **Start aplikasi**
9. **Setup monitoring**
10. **Setup backup**

Detail lengkap ada di **DEPLOYMENT_GUIDE.md**

---

### 🔧 Common Issues & Solutions

#### Issue 1: Port 3000 sudah digunakan
```bash
# Solution: Ganti port di .env
PORT=3001

# Restart
docker-compose down
docker-compose up -d

# Access: http://localhost:3001
```

#### Issue 2: Docker not running
```bash
# Solution: Start Docker Desktop
# Windows/Mac: Open Docker Desktop app
# Linux: sudo systemctl start docker
```

#### Issue 3: Chatbot tidak merespon
```bash
# Check 1: Verify GEMINI_API_KEY di .env
cat .env | grep GEMINI

# Check 2: View logs
docker-compose logs app | grep -i gemini

# Check 3: Verify gemini-2.5-flash model
docker-compose logs app | grep "gemini-2.5-flash"

# Check 4: Test API quota (Free tier: 60 req/min, 1500 req/day)
# Pastikan belum exceed quota
```

#### Issue 4: Autocomplete tidak muncul
```bash
# Check 1: Verify hotels data loaded
curl http://localhost:3000/api/hotels

# Check 2: Check browser console
# Buka DevTools (F12) -> Console tab
# Lihat ada error atau tidak

# Check 3: Clear browser cache
# Hard refresh: Ctrl+Shift+R (Windows/Linux) atau Cmd+Shift+R (Mac)
```

#### Issue 5: Search validation error
```bash
# Pastikan semua field terisi:
# - Location: harus diisi
# - Min Price: harus diisi (format: 500000 atau 500.000)
# - Max Price: harus diisi dan >= Min Price

# Jika red border muncul:
# - Mulai ketik di field untuk clear error
# - Atau klik Reset button untuk clear semua
```

#### Issue 6: Voice feedback tidak sesuai
```bash
# Expected behavior:
# - Voice input (microphone) → Bot response dengan VOICE
# - Text input (ketik) → Bot response TANPA voice

# Jika voice selalu muncul:
# - Check browser console untuk error
# - Pastikan menggunakan code terbaru
# - Refresh browser dengan hard reload
```

#### Issue 7: Database error
```bash
# Solution: Reset database
docker-compose down -v
docker-compose up -d

# Wait 10 seconds for initialization
sleep 10

# Test: curl http://localhost:3000/health
```

#### Issue 8: Voice input tidak berfungsi
- **Cause**: Browser tidak support Web Speech API
- **Solution**: 
  - Gunakan Chrome/Edge (recommended)
  - Atau gunakan text input saja
  - Check: https://caniuse.com/speech-recognition

---

### 📚 Additional Resources

Baca file-file ini untuk informasi lebih detail:

1. **QUICK_START.md** - Quick setup guide
2. **README.md** - Complete documentation
3. **DEPLOYMENT_GUIDE.md** - Production deployment
4. **CHATBOT_GUIDE.md** - Gemini AI & chatbot details

---

### 🎉 Success!

Jika semua step berhasil, Anda sekarang memiliki:

✅ Hotel booking application yang fully functional
✅ AI-powered chatbot dengan voice input
✅ Admin dashboard untuk management
✅ PostgreSQL database
✅ Docker containerized
✅ Production-ready architecture

**Enjoy your application! 🚀**

---

### 💡 Tips for Best Experience

1. **Browser**: Gunakan Chrome atau Edge untuk full features (voice input/output)
2. **API Key**: Jangan share API key Anda (Rate limit: 60 req/min)
3. **Password**: Segera ganti admin password default
4. **Search**: Gunakan autocomplete dengan keyboard navigation untuk faster search
5. **Validation**: Perhatikan red border indicators untuk field errors
6. **Voice vs Text**: Voice input akan trigger voice response, text input tidak
7. **Mobile**: Test responsive design di berbagai screen sizes
8. **Backup**: Setup automated backup untuk production
9. **Monitoring**: Implement logging system
10. **Security**: Use strong passwords dan secrets
11. **Updates**: Keep dependencies up to date

---

### 📞 Need Help?

**Quick Troubleshooting:**
```bash
# 1. Check logs
docker-compose logs -f

# 2. Check containers
docker-compose ps

# 3. Check health
curl http://localhost:3000/health

# 4. Restart
docker-compose restart

# 5. Full reset
docker-compose down -v
docker-compose up -d
```

**Documentation:**
- Read README.md
- Check DEPLOYMENT_GUIDE.md
- Review CHATBOT_GUIDE.md

---

## 📱 Mobile Testing

Aplikasi responsive dan bisa diakses dari mobile:

1. **Find your local IP**:
   ```bash
   # Windows
   ipconfig | findstr IPv4
   
   # Mac/Linux
   ifconfig | grep "inet "
   ```

2. **Access from mobile**:
   - Connect ke WiFi yang sama
   - Buka browser di mobile
   - Access: http://YOUR_IP:3000
   - Example: http://192.168.1.100:3000

3. **Test features**:
   - Touch-friendly interface
   - Responsive layout
   - Hamburger menu navigation
   - Chatbot on mobile
   - Autocomplete works on mobile
   - Booking form mobile-optimized

---

### 🎯 Key Features to Test

#### 1. Smart Autocomplete
- Ketik minimal 1 karakter untuk trigger suggestions
- Maximum 8 suggestions ditampilkan
- Highlighting untuk matching text
- Keyboard navigation: ↑ (previous), ↓ (next), Enter (select), Esc (close)
- Click outside untuk close dropdown

#### 2. Price Formatting
- Auto-format dengan thousand separator
- Input: 1000000 → Display: 1.000.000
- Real-time formatting saat mengetik
- Works di Min Price dan Max Price fields

#### 3. Form Validation
- Visual feedback dengan red border
- Alert messages yang jelas
- Auto-clear error saat mulai mengetik
- Validate price range (min <= max)

#### 4. Conditional Voice Feedback
- **Voice Input** (🎤) → Bot speaks response
- **Text Input** (⌨️) → Bot silent (no voice)
- Language-specific voices (id-ID / en-US)
- Clear behavior differences

#### 5. Markdown Rendering
- **Bold**: Nama hotel dan highlights penting
- **Lists**: Bullet points untuk daftar
- **Clean Layout**: Paragraphs dengan proper spacing
- **Code blocks**: Untuk technical info (jika ada)

#### 6. Responsive Navigation
- **Desktop** (≥768px): Full menu visible
- **Mobile** (<768px): Hamburger menu
- **Animation**: Smooth toggle (☰ ↔ ×)
- **Touch-friendly**: Optimized untuk mobile interaction

---

### 🆕 Recent Updates (Version 1.0)

Features yang sudah diimplementasikan:

✅ **Location autocomplete** dengan keyboard navigation
✅ **Price range filter** dengan thousand separator
✅ **Search validation** dengan visual feedback
✅ **Reset filter** functionality
✅ **Smart voice feedback** (conditional)
✅ **Markdown-to-HTML** rendering
✅ **Responsive hamburger menu**
✅ **Proporsional desktop layout** (4:5:3)
✅ **Enhanced system prompts** untuk Gemini AI
✅ **Docker volume mounting** untuk development

---

### 📚 Documentation

Untuk detail lebih lengkap, baca dokumentasi berikut:

1. **README.md** - Complete project documentation
   - Full feature list
   - Technology stack
   - API endpoints
   - Troubleshooting guide

2. **CHATBOT_GUIDE.md** - Detailed chatbot documentation
   - Google Gemini AI setup
   - Voice input/output configuration
   - Markdown rendering implementation
   - Browser compatibility
   - Performance optimization

3. **DEPLOYMENT_GUIDE.md** - Production deployment guide
   - Server setup
   - SSL/TLS configuration
   - Monitoring setup
   - Backup strategies

---

**Installation Complete! Happy Coding! 🎊**

---

**Developer**: Raka Admiral Abdurrahman

**Program**: Maju Bareng AI Batch 16 by Hacktiv8

**Project**: Hotel Booking Application with Agentic AI Integration
