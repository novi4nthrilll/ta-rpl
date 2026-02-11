# QR Absence System - Auto Installer (Windows)
# This script will install all dependencies and setup the system

$ErrorActionPreference = "Stop"

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "  QR Absence System - Auto Installer" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "✓ Starting installation..." -ForegroundColor Green
Write-Host ""

# Function to check if command exists
function Test-Command {
    param($Command)
    $null -ne (Get-Command $Command -ErrorAction SilentlyContinue)
}

# Check prerequisites
Write-Host "Checking prerequisites..." -ForegroundColor Yellow

# Check PHP
if (-not (Test-Command php)) {
    Write-Host "❌ PHP is not installed" -ForegroundColor Red
    Write-Host "Please install PHP 8.2 or higher" -ForegroundColor Red
    exit 1
}
$phpVersion = php -v | Select-Object -First 1
Write-Host "✓ PHP found: $phpVersion" -ForegroundColor Green

# Check Composer
if (-not (Test-Command composer)) {
    Write-Host "❌ Composer is not installed" -ForegroundColor Red
    Write-Host "Please install Composer from https://getcomposer.org/" -ForegroundColor Red
    exit 1
}
$composerVersion = composer --version | Select-Object -First 1
Write-Host "✓ Composer found: $composerVersion" -ForegroundColor Green

# Check Node.js
if (-not (Test-Command node)) {
    Write-Host "❌ Node.js is not installed" -ForegroundColor Red
    Write-Host "Please install Node.js 18 or higher" -ForegroundColor Red
    exit 1
}
$nodeVersion = node -v
Write-Host "✓ Node.js found: $nodeVersion" -ForegroundColor Green

# Check npm
if (-not (Test-Command npm)) {
    Write-Host "❌ npm is not installed" -ForegroundColor Red
    exit 1
}
$npmVersion = npm -v
Write-Host "✓ npm found: $npmVersion" -ForegroundColor Green

Write-Host ""
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "  Installing Backend (Laravel)" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

Set-Location backend

# Install PHP dependencies
Write-Host "Installing PHP dependencies..." -ForegroundColor Yellow
composer install --no-interaction --prefer-dist --optimize-autoloader

# Setup .env file for SQLite
if (-not (Test-Path .env)) {
    Write-Host "Creating .env file..." -ForegroundColor Yellow
    Copy-Item .env.example .env
    
    # Configure for SQLite
    (Get-Content .env) -replace 'DB_CONNECTION=mysql', 'DB_CONNECTION=sqlite' | Set-Content .env
    (Get-Content .env) -replace 'DB_HOST=127.0.0.1', '#DB_HOST=127.0.0.1' | Set-Content .env
    (Get-Content .env) -replace 'DB_PORT=3306', '#DB_PORT=3306' | Set-Content .env
    (Get-Content .env) -replace 'DB_DATABASE=qr_absence', '#DB_DATABASE=qr_absence' | Set-Content .env
    (Get-Content .env) -replace 'DB_USERNAME=root', '#DB_USERNAME=root' | Set-Content .env
    (Get-Content .env) -replace 'DB_PASSWORD=', '#DB_PASSWORD=' | Set-Content .env
    
    Write-Host "✓ .env file created with SQLite configuration" -ForegroundColor Green
}

# Generate app key
Write-Host "Generating application key..." -ForegroundColor Yellow
php artisan key:generate --force

# Create SQLite database
Write-Host "Creating SQLite database..." -ForegroundColor Yellow
New-Item -ItemType File -Path "database\database.sqlite" -Force | Out-Null

# Run migrations
Write-Host "Running database migrations..." -ForegroundColor Yellow
php artisan migrate --force

# Run seeders
Write-Host "Seeding database with initial data..." -ForegroundColor Yellow
php artisan db:seed --force

Write-Host "✓ Backend setup complete!" -ForegroundColor Green
Write-Host ""

Set-Location ..

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "  Installing Frontend (React)" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

Set-Location frontend

# Clean install to avoid module issues
Write-Host "Cleaning old dependencies..." -ForegroundColor Yellow
Remove-Item -Path "node_modules" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -Path "package-lock.json" -Force -ErrorAction SilentlyContinue

# Install dependencies
Write-Host "Installing frontend dependencies..." -ForegroundColor Yellow
npm install

# Setup .env
if (-not (Test-Path .env)) {
    Write-Host "Creating frontend .env file..." -ForegroundColor Yellow
    @"
VITE_API_URL=http://localhost:8000
"@ | Out-File -FilePath .env -Encoding UTF8
    Write-Host "✓ Frontend .env created" -ForegroundColor Green
}

Write-Host "✓ Frontend setup complete!" -ForegroundColor Green
Write-Host ""

Set-Location ..

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "  Installing Desktop App (Electron)" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

Set-Location deskta

# Clean install to avoid module issues
Write-Host "Cleaning old dependencies..." -ForegroundColor Yellow
Remove-Item -Path "node_modules" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -Path "package-lock.json" -Force -ErrorAction SilentlyContinue

# Install dependencies
Write-Host "Installing desktop app dependencies..." -ForegroundColor Yellow
npm install

# Setup .env
if (-not (Test-Path .env)) {
    Write-Host "Creating desktop .env file..." -ForegroundColor Yellow
    @"
VITE_API_URL=http://localhost:8000
"@ | Out-File -FilePath .env -Encoding UTF8
    Write-Host "✓ Desktop .env created" -ForegroundColor Green
}

Write-Host "✓ Desktop app setup complete!" -ForegroundColor Green
Write-Host ""

Set-Location ..

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "  Installing WhatsApp Gateway" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

Set-Location whatekster

# Clean install to avoid module issues
Write-Host "Cleaning old dependencies..." -ForegroundColor Yellow
Remove-Item -Path "node_modules" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -Path "package-lock.json" -Force -ErrorAction SilentlyContinue

# Install dependencies
Write-Host "Installing WhatsApp gateway dependencies..." -ForegroundColor Yellow
npm install

# Setup .env
if (-not (Test-Path .env)) {
    Write-Host "Creating WhatsApp gateway .env file..." -ForegroundColor Yellow
    Copy-Item .env.example .env
    Write-Host "✓ WhatsApp gateway .env created" -ForegroundColor Green
}

Write-Host "✓ WhatsApp gateway setup complete!" -ForegroundColor Green
Write-Host ""

Set-Location ..

Write-Host ""
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "  ✅ Installation Complete!" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "📝 Default Login Credentials:" -ForegroundColor Yellow
Write-Host ""
Write-Host "  Admin:"
Write-Host "    Username: admin"
Write-Host "    Password: password123"
Write-Host ""
Write-Host "  Waka:"
Write-Host "    Username: waka1"
Write-Host "    Password: password123"
Write-Host ""
Write-Host "  Guru:"
Write-Host "    Username: guru1"
Write-Host "    Password: password123"
Write-Host ""
Write-Host "  Wali Kelas:"
Write-Host "    Username: walikelas1"
Write-Host "    Password: password123"
Write-Host ""
Write-Host "  Siswa:"
Write-Host "    Username: siswa1, siswa2, siswa3"
Write-Host "    Password: password123"
Write-Host ""
Write-Host "  Pengurus Kelas:"
Write-Host "    Username: pengurus1"
Write-Host "    Password: password123"
Write-Host ""
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "  🚀 How to Run" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Start Backend:"
Write-Host "   cd backend && php artisan serve"
Write-Host ""
Write-Host "2. Start Frontend (Web):"
Write-Host "   cd frontend && npm run dev"
Write-Host ""
Write-Host "3. Start Desktop App:"
Write-Host "   cd deskta && npm run dev"
Write-Host ""
Write-Host "4. Start WhatsApp Gateway (Optional):"
Write-Host "   cd whatekster && npm start"
Write-Host ""
Write-Host "Or use the quick start script:"
Write-Host "   .\run-dev.ps1"
Write-Host ""
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""
