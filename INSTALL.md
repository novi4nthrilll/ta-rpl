# QR Absence System - Installation Guide

## 📋 Prerequisites

Before running the installer, make sure you have:

### Required Software

1. **PHP 8.2 or higher**
   - Linux: `sudo apt install php8.2 php8.2-cli php8.2-sqlite3 php8.2-mbstring php8.2-xml php8.2-curl`
   - macOS: `brew install php@8.2`
   - Windows: Download from [php.net](https://www.php.net/downloads)

2. **Composer**
   - Download from [getcomposer.org](https://getcomposer.org/)

3. **Node.js 18 or higher**
   - Download from [nodejs.org](https://nodejs.org/)

4. **npm** (comes with Node.js)

### Optional (for development)

- Git (for version control)
- VS Code or your preferred IDE

## 🚀 Quick Installation

### Linux / macOS

```bash
# Make installer executable
chmod +x install.sh

# Run installer
./install.sh
```

### Windows

```powershell
# Run PowerShell as Administrator (optional but recommended)
# Then run:
.\install.ps1
```

## 📦 What the Installer Does

The installer will automatically:

1. ✅ Check all prerequisites (PHP, Composer, Node.js, npm)
2. ✅ Install backend dependencies (Laravel/PHP packages)
3. ✅ Setup SQLite database (no MySQL required!)
4. ✅ Run database migrations
5. ✅ Seed database with test users
6. ✅ Install frontend dependencies (React)
7. ✅ Install desktop app dependencies (Electron + React)
8. ✅ Install WhatsApp gateway dependencies
9. ✅ Create all necessary .env files

## 🎯 After Installation

### Start All Services

Use the quick start script:

**Linux/macOS:**
```bash
./run-dev.sh
```

**Windows:**
```powershell
.\run-dev.ps1
```

### Or Start Individually

**Backend (Laravel):**
```bash
cd backend
php artisan serve
# Runs on http://localhost:8000
```

**Frontend (Web App):**
```bash
cd frontend
npm run dev
# Runs on http://localhost:5173
```

**Desktop App:**
```bash
cd deskta
npm run dev
# Runs on http://localhost:5174
```

**WhatsApp Gateway (Optional):**
```bash
cd whatekster
npm start
# Runs on http://localhost:3000
```

## 🔐 Default Login Credentials

All passwords are: `password123`

### Admin
- Username: `admin`
- Access: Full system administration

### Waka (Wakil Kepala Sekolah)
- Username: `waka1`
- Access: School management, reports

### Guru (Teacher)
- Username: `guru1`
- Access: Attendance management, class schedules

### Wali Kelas (Homeroom Teacher)
- Username: `walikelas1`
- Access: Class management, student attendance

### Siswa (Student)
- Username: `siswa1`, `siswa2`, `siswa3`
- Access: View own attendance, schedules

### Pengurus Kelas (Class Officer)
- Username: `pengurus1`
- Access: Manage class attendance

## 🗄️ Database

The system uses **SQLite** by default for easy setup and portability.

- Database file: `backend/database/database.sqlite`
- No MySQL/MariaDB installation required
- Perfect for development and small deployments

### Switch to MySQL (Optional)

If you need MySQL for production:

1. Edit `backend/.env`:
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=qr_absence
DB_USERNAME=root
DB_PASSWORD=your_password
```

2. Create database:
```bash
mysql -u root -p -e "CREATE DATABASE qr_absence;"
```

3. Run migrations:
```bash
cd backend
php artisan migrate:fresh --seed
```

## 🔧 Troubleshooting

### "PHP not found"
- Make sure PHP is installed and in your PATH
- Test: `php -v`

### "Composer not found"
- Install Composer from getcomposer.org
- Test: `composer --version`

### "Node not found"
- Install Node.js from nodejs.org
- Test: `node -v`

### Permission errors (Linux/macOS)
```bash
# Fix storage permissions
cd backend
chmod -R 775 storage bootstrap/cache
```

### Port already in use
- Backend (8000): Change in `php artisan serve --port=8001`
- Frontend (5173): Change in `frontend/vite.config.js`
- Desktop (5174): Change in `deskta/vite.config.ts`

### Database errors
```bash
# Reset database
cd backend
rm database/database.sqlite
touch database/database.sqlite
php artisan migrate:fresh --seed
```

## 📱 Features

- ✅ QR Code attendance scanning
- ✅ Manual attendance input
- ✅ Real-time notifications
- ✅ Multi-role access (Admin, Teacher, Student, etc.)
- ✅ Schedule management
- ✅ Attendance reports
- ✅ WhatsApp integration (optional)
- ✅ Desktop and web applications
- ✅ Responsive design

## 🆘 Support

If you encounter any issues:

1. Check the troubleshooting section above
2. Review the error messages carefully
3. Make sure all prerequisites are installed
4. Try running the installer again

## 📄 License

This project is for educational purposes.

---

**Happy coding! 🚀**
