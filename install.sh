#!/bin/bash

# QR Absence System - Auto Installer
# This script will install all dependencies and setup the system

set -e  # Exit on error

echo "=========================================="
echo "  QR Absence System - Auto Installer"
echo "=========================================="
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if running as root
if [ "$EUID" -eq 0 ]; then 
    echo -e "${RED}❌ Please do not run as root${NC}"
    exit 1
fi

echo -e "${GREEN}✓${NC} Starting installation..."
echo ""

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check prerequisites
echo "Checking prerequisites..."

# Check PHP
if ! command_exists php; then
    echo -e "${RED}❌ PHP is not installed${NC}"
    echo "Please install PHP 8.2 or higher"
    exit 1
fi
echo -e "${GREEN}✓${NC} PHP found: $(php -v | head -n 1)"

# Check Composer
if ! command_exists composer; then
    echo -e "${RED}❌ Composer is not installed${NC}"
    echo "Please install Composer from https://getcomposer.org/"
    exit 1
fi
echo -e "${GREEN}✓${NC} Composer found: $(composer --version | head -n 1)"

# Check Node.js
if ! command_exists node; then
    echo -e "${RED}❌ Node.js is not installed${NC}"
    echo "Please install Node.js 18 or higher"
    exit 1
fi
echo -e "${GREEN}✓${NC} Node.js found: $(node -v)"

# Check npm
if ! command_exists npm; then
    echo -e "${RED}❌ npm is not installed${NC}"
    exit 1
fi
echo -e "${GREEN}✓${NC} npm found: $(npm -v)"

echo ""
echo "=========================================="
echo "  Installing Backend (Laravel)"
echo "=========================================="
echo ""

cd backend

# Install PHP dependencies
echo "Installing PHP dependencies..."
composer install --no-interaction --prefer-dist --optimize-autoloader

# Setup .env file for SQLite
if [ ! -f .env ]; then
    echo "Creating .env file..."
    cp .env.example .env
    
    # Configure for SQLite
    sed -i 's/DB_CONNECTION=mysql/DB_CONNECTION=sqlite/' .env
    sed -i 's/DB_HOST=127.0.0.1/#DB_HOST=127.0.0.1/' .env
    sed -i 's/DB_PORT=3306/#DB_PORT=3306/' .env
    sed -i 's/DB_DATABASE=qr_absence/#DB_DATABASE=qr_absence/' .env
    sed -i 's/DB_USERNAME=root/#DB_USERNAME=root/' .env
    sed -i 's/DB_PASSWORD=/#DB_PASSWORD=/' .env
    
    echo -e "${GREEN}✓${NC} .env file created with SQLite configuration"
fi

# Generate app key
echo "Generating application key..."
php artisan key:generate --force

# Create SQLite database
echo "Creating SQLite database..."
touch database/database.sqlite
chmod 664 database/database.sqlite

# Run migrations
echo "Running database migrations..."
php artisan migrate --force

# Run seeders
echo "Seeding database with initial data..."
php artisan db:seed --force

echo -e "${GREEN}✓${NC} Backend setup complete!"
echo ""

cd ..

echo "=========================================="
echo "  Installing Frontend (React)"
echo "=========================================="
echo ""

cd frontend

# Clean install to avoid module issues
echo "Cleaning old dependencies..."
rm -rf node_modules package-lock.json

# Install dependencies
echo "Installing frontend dependencies..."
npm install

# Setup .env
if [ ! -f .env ]; then
    echo "Creating frontend .env file..."
    cat > .env << EOF
VITE_API_URL=http://localhost:8000
EOF
    echo -e "${GREEN}✓${NC} Frontend .env created"
fi

echo -e "${GREEN}✓${NC} Frontend setup complete!"
echo ""

cd ..

echo "=========================================="
echo "  Installing Desktop App (Electron)"
echo "=========================================="
echo ""

cd deskta

# Clean install to avoid module issues
echo "Cleaning old dependencies..."
rm -rf node_modules package-lock.json

# Install dependencies
echo "Installing desktop app dependencies..."
npm install

# Setup .env
if [ ! -f .env ]; then
    echo "Creating desktop .env file..."
    cat > .env << EOF
VITE_API_URL=http://localhost:8000
EOF
    echo -e "${GREEN}✓${NC} Desktop .env created"
fi

echo -e "${GREEN}✓${NC} Desktop app setup complete!"
echo ""

cd ..

echo "=========================================="
echo "  Installing WhatsApp Gateway"
echo "=========================================="
echo ""

cd whatekster

# Clean install to avoid module issues
echo "Cleaning old dependencies..."
rm -rf node_modules package-lock.json

# Install dependencies
echo "Installing WhatsApp gateway dependencies..."
npm install

# Setup .env
if [ ! -f .env ]; then
    echo "Creating WhatsApp gateway .env file..."
    cp .env.example .env
    echo -e "${GREEN}✓${NC} WhatsApp gateway .env created"
fi

echo -e "${GREEN}✓${NC} WhatsApp gateway setup complete!"
echo ""

cd ..

echo ""
echo "=========================================="
echo "  ✅ Installation Complete!"
echo "=========================================="
echo ""
echo "📝 Default Login Credentials:"
echo ""
echo "  Admin:"
echo "    Username: admin"
echo "    Password: password123"
echo ""
echo "  Waka:"
echo "    Username: waka1"
echo "    Password: password123"
echo ""
echo "  Guru:"
echo "    Username: guru1"
echo "    Password: password123"
echo ""
echo "  Wali Kelas:"
echo "    Username: walikelas1"
echo "    Password: password123"
echo ""
echo "  Siswa:"
echo "    Username: siswa1, siswa2, siswa3"
echo "    Password: password123"
echo ""
echo "  Pengurus Kelas:"
echo "    Username: pengurus1"
echo "    Password: password123"
echo ""
echo "=========================================="
echo "  🚀 How to Run"
echo "=========================================="
echo ""
echo "1. Start Backend:"
echo "   cd backend && php artisan serve"
echo ""
echo "2. Start Frontend (Web):"
echo "   cd frontend && npm run dev"
echo ""
echo "3. Start Desktop App:"
echo "   cd deskta && npm run dev"
echo ""
echo "4. Start WhatsApp Gateway (Optional):"
echo "   cd whatekster && npm start"
echo ""
echo "Or use the quick start script:"
echo "   ./run-dev.sh"
echo ""
echo "=========================================="
echo ""
