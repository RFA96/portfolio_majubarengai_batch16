# 🚀 Panduan Deployment Hotel Booking App

## Quick Start (5 Menit)

```bash
# 1. Clone repository
git clone <repository-url>
cd hotel-booking-app

# 2. Setup environment
cp .env.example .env
# Edit .env dan isi GEMINI_API_KEY Anda

# 3. Jalankan aplikasi
./scripts/start.sh
# Atau: docker-compose up -d

# 4. Akses aplikasi
# http://localhost:3000
```

## 📋 Checklist Deployment

### ✅ Persiapan

- [ ] Docker dan Docker Compose terinstall
- [ ] Port 3000 dan 5432 tersedia
- [ ] Google Gemini API Key sudah didapat
- [ ] File .env sudah dikonfigurasi

### ✅ Konfigurasi Environment

Edit file `.env`:

```env
# 1. Database Password (WAJIB DIGANTI untuk production)
DB_PASSWORD=your_strong_password_here

# 2. Session & JWT Secrets (WAJIB DIGANTI untuk production)
SESSION_SECRET=your_random_string_min_32_chars
JWT_SECRET=your_random_string_min_32_chars

# 3. Google Gemini API Key (WAJIB)
GEMINI_API_KEY=your_gemini_api_key

# 4. Admin Password (WAJIB DIGANTI setelah login pertama)
ADMIN_PASSWORD=Admin@123456

# 5. Environment
NODE_ENV=production  # Untuk production
```

### ✅ Deployment Steps

#### 1. Build dan Start Containers

```bash
# Build images
docker-compose build

# Start semua services
docker-compose up -d

# Verify containers running
docker-compose ps
```

Expected output:
```
NAME                    STATUS              PORTS
hotel_booking_app       Up                  0.0.0.0:3000->3000/tcp
hotel_booking_db        Up (healthy)        0.0.0.0:5432->5432/tcp
```

#### 2. Verify Database

```bash
# Check database connection
docker-compose logs postgres

# Access PostgreSQL
docker exec -it hotel_booking_db psql -U postgres -d hotel_booking_db

# Check tables
\dt

# Exit
\q
```

#### 3. Verify Application

```bash
# Check application logs
docker-compose logs app

# Test health endpoint
curl http://localhost:3000/health

# Expected response:
# {"status":"OK","timestamp":"2025-01-01T00:00:00.000Z"}
```

#### 4. Test Aplikasi

1. **Homepage**: http://localhost:3000
   - Verifikasi hotels tampil
   - Test search dan filter
   - Test chatbot (klik icon di pojok kanan bawah)

2. **Booking**: http://localhost:3000/booking
   - Pilih hotel
   - Isi form booking
   - Submit booking

3. **Admin Panel**: http://localhost:3000/admin
   - Login dengan credentials default
   - Ubah password segera
   - Verifikasi dashboard
   - Test manajemen hotel dan booking

## 🔒 Security Checklist

### WAJIB untuk Production:

1. **Ganti Password Default**
```bash
# Login ke admin panel
# http://localhost:3000/admin
# Username: admin
# Password: Admin@123456

# Segera ubah password!
```

2. **Generate Strong Secrets**
```bash
# Generate random string untuk secrets
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Copy hasil ke .env:
# SESSION_SECRET=<hasil>
# JWT_SECRET=<hasil>
```

3. **Database Password**
```env
# Gunakan password yang kuat
DB_PASSWORD=ComplexPassword123!@#
```

4. **Environment Variables**
```bash
# JANGAN commit file .env ke git!
# Sudah ada di .gitignore
```

5. **HTTPS Setup**
```bash
# Untuk production, gunakan reverse proxy (nginx/apache)
# dengan SSL certificate dari Let's Encrypt
```

## 🌐 Production Deployment (Server)

### Deployment ke VPS/Cloud Server

1. **Persiapan Server**
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Install Docker Compose
sudo apt install docker-compose -y

# Add user to docker group
sudo usermod -aG docker $USER
```

2. **Clone dan Deploy**
```bash
# Clone repository
git clone <repository-url>
cd hotel-booking-app

# Setup environment
cp .env.example .env
nano .env  # Edit configuration

# Deploy
docker-compose up -d
```

3. **Setup Nginx Reverse Proxy**
```bash
# Install Nginx
sudo apt install nginx -y

# Create nginx config
sudo nano /etc/nginx/sites-available/hotel-booking
```

Nginx configuration:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/hotel-booking /etc/nginx/sites-enabled/

# Test nginx config
sudo nginx -t

# Restart nginx
sudo systemctl restart nginx
```

4. **Setup SSL dengan Let's Encrypt**
```bash
# Install certbot
sudo apt install certbot python3-certbot-nginx -y

# Get certificate
sudo certbot --nginx -d your-domain.com

# Auto-renewal
sudo certbot renew --dry-run
```

5. **Setup Firewall**
```bash
# Allow HTTP/HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 22/tcp  # SSH

# Enable firewall
sudo ufw enable
```

## 🔄 Update Aplikasi

```bash
# Pull latest changes
git pull origin main

# Rebuild containers
docker-compose down
docker-compose up -d --build

# Verify
docker-compose ps
```

## 💾 Backup & Recovery

### Backup Database

```bash
# Backup database
docker exec hotel_booking_db pg_dump -U postgres hotel_booking_db > backup_$(date +%Y%m%d_%H%M%S).sql

# Compress backup
gzip backup_*.sql
```

### Restore Database

```bash
# Stop application
docker-compose stop app

# Restore
docker exec -i hotel_booking_db psql -U postgres hotel_booking_db < backup.sql

# Start application
docker-compose start app
```

### Automated Backup Script

Create `scripts/backup.sh`:
```bash
#!/bin/bash
BACKUP_DIR="/path/to/backups"
DATE=$(date +%Y%m%d_%H%M%S)
FILENAME="hotel_booking_backup_$DATE.sql"

docker exec hotel_booking_db pg_dump -U postgres hotel_booking_db > "$BACKUP_DIR/$FILENAME"
gzip "$BACKUP_DIR/$FILENAME"

# Keep only last 7 days
find $BACKUP_DIR -name "*.sql.gz" -mtime +7 -delete

echo "Backup completed: $FILENAME.gz"
```

Setup cron:
```bash
chmod +x scripts/backup.sh

# Add to crontab (daily at 2 AM)
crontab -e
# Add: 0 2 * * * /path/to/hotel-booking-app/scripts/backup.sh
```

## 📊 Monitoring

### View Logs

```bash
# All logs
docker-compose logs -f

# App logs only
docker-compose logs -f app

# Database logs only
docker-compose logs -f postgres

# Last 100 lines
docker-compose logs --tail=100 app
```

### Container Stats

```bash
# Real-time stats
docker stats

# Specific container
docker stats hotel_booking_app
```

### Health Monitoring

Setup monitoring script `scripts/monitor.sh`:
```bash
#!/bin/bash
HEALTH_URL="http://localhost:3000/health"

response=$(curl -s -o /dev/null -w "%{http_code}" $HEALTH_URL)

if [ $response -eq 200 ]; then
    echo "✅ Application is healthy"
else
    echo "❌ Application is down (HTTP $response)"
    # Send alert (email, slack, etc)
    docker-compose restart app
fi
```

## 🐛 Troubleshooting

### Container Won't Start

```bash
# Check logs
docker-compose logs app

# Rebuild
docker-compose down
docker-compose up -d --build --force-recreate
```

### Database Connection Error

```bash
# Check database is running
docker-compose ps postgres

# Check database logs
docker-compose logs postgres

# Restart database
docker-compose restart postgres

# Wait for healthy status
docker-compose ps
```

### Port Already in Use

```bash
# Find process using port 3000
lsof -i :3000

# Kill process
kill -9 <PID>

# Or change port in .env
PORT=3001
```

### Out of Memory

```bash
# Check memory usage
docker stats

# Increase memory limit in docker-compose.yml:
services:
  app:
    mem_limit: 1g
    mem_reservation: 512m
```

### Database Full

```bash
# Check volume size
docker system df

# Cleanup old data
docker exec -it hotel_booking_db psql -U postgres -d hotel_booking_db -c "DELETE FROM bookings WHERE created_at < NOW() - INTERVAL '1 year';"

# Vacuum database
docker exec -it hotel_booking_db psql -U postgres -d hotel_booking_db -c "VACUUM FULL;"
```

## 📱 Testing

### Manual Testing Checklist

- [ ] Homepage loads correctly
- [ ] Hotels display with images
- [ ] Search and filters work
- [ ] Chatbot opens and responds
- [ ] Voice input works
- [ ] Language toggle works
- [ ] Booking form validates correctly
- [ ] Booking submission succeeds
- [ ] Admin login works
- [ ] Admin dashboard shows stats
- [ ] Admin can manage hotels
- [ ] Admin can manage bookings

### API Testing with cURL

```bash
# Health check
curl http://localhost:3000/health

# Get hotels
curl http://localhost:3000/api/hotels

# Get specific hotel
curl http://localhost:3000/api/hotels/1

# Admin login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"Admin@123456"}'

# Chatbot
curl -X POST http://localhost:3000/api/chatbot/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"Cari hotel di Jakarta","language":"id"}'
```

## 📞 Support

Untuk masalah deployment, cek:
1. Logs: `docker-compose logs -f`
2. Container status: `docker-compose ps`
3. System resources: `docker stats`
4. Health endpoint: `curl http://localhost:3000/health`

## ✅ Post-Deployment Checklist

- [ ] Aplikasi accessible via browser
- [ ] Database initialized dengan sample data
- [ ] Chatbot merespon dengan baik
- [ ] Admin login berhasil
- [ ] Password default sudah diganti
- [ ] Backup script sudah disetup
- [ ] Monitoring sudah aktif
- [ ] SSL certificate terinstall (production)
- [ ] Firewall dikonfigurasi
- [ ] Documentation complete

---

**Selamat! Aplikasi Anda sudah siap digunakan! 🎉**
