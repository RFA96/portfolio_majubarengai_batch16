#!/bin/bash

echo "🚀 Hotel Booking App - Quick Start Script"
echo "=========================================="
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "⚠️  File .env tidak ditemukan!"
    echo "📝 Membuat .env dari .env.example..."
    cp .env.example .env
    echo "✅ File .env telah dibuat"
    echo ""
    echo "⚠️  PENTING: Edit file .env dan isi GEMINI_API_KEY Anda!"
    echo "   Dapatkan API key di: https://aistudio.google.com/"
    echo ""
    read -p "Press Enter setelah mengisi GEMINI_API_KEY..."
fi

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker tidak berjalan. Silakan start Docker terlebih dahulu."
    exit 1
fi

echo "🐳 Starting Docker containers..."
docker-compose up -d

echo ""
echo "⏳ Menunggu database siap..."
sleep 10

echo ""
echo "✅ Aplikasi berhasil dijalankan!"
echo ""
echo "📍 Akses aplikasi di:"
echo "   - Homepage: http://localhost:3000"
echo "   - Booking: http://localhost:3000/booking"
echo "   - Admin Panel: http://localhost:3000/admin"
echo ""
echo "🔑 Login Admin:"
echo "   - Username: admin"
echo "   - Password: Admin@123456"
echo ""
echo "📊 Untuk melihat logs:"
echo "   docker-compose logs -f"
echo ""
echo "🛑 Untuk stop aplikasi:"
echo "   docker-compose down"
echo ""
