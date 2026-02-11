#!/bin/bash

# Root Setup Script for both Backend and Frontend
set -e

echo "🌟 Starting Full Project Setup..."

# Check required commands
echo "🔍 Checking required dependencies..."
MISSING_DEPS=()

if ! command -v php &> /dev/null; then
    MISSING_DEPS+=("php")
fi

if ! command -v composer &> /dev/null; then
    MISSING_DEPS+=("composer")
fi

if ! command -v node &> /dev/null; then
    MISSING_DEPS+=("node")
fi

if [ ${#MISSING_DEPS[@]} -ne 0 ]; then
    echo "❌ Missing required dependencies: ${MISSING_DEPS[*]}"
    echo "Please install them before running setup."
    exit 1
fi

echo "✅ All required dependencies found!"

# Setup Backend
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📡 Setting up Backend..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
cd backend
if [ -f "./setup.sh" ]; then
    chmod +x ./setup.sh
    ./setup.sh
else
    echo "⚠️  setup.sh not found, running manual setup..."
    
    # Copy .env if not exists
    if [ ! -f ".env" ]; then
        cp .env.example .env
        echo "✅ Created .env from .env.example"
    fi
    
    # Install composer dependencies
    composer install --no-interaction
    
    # Generate app key
    php artisan key:generate --force
    
    # Create SQLite database
    mkdir -p database
    touch database/database.sqlite
    echo "✅ Created SQLite database"
    
    # Run migrations
    php artisan migrate --force
    echo "✅ Database migrated"
    
    # Install npm dependencies
    if command -v bun &> /dev/null; then
        bun install
    elif command -v npm &> /dev/null; then
        npm install
    fi
fi
cd ..

# Centralized Reverb Key Generation
if [ -f "backend/.env" ]; then
    echo ""
    echo "🔑 Configuring Reverb keys..."
    
    get_env_val() {
        grep "^$1=" backend/.env 2>/dev/null | cut -d '=' -f2- | tr -d '"' | tr -d "'"
    }

    APP_ID=$(get_env_val "REVERB_APP_ID")
    APP_KEY=$(get_env_val "REVERB_APP_KEY")

    if [ -z "$APP_ID" ] || [ -z "$APP_KEY" ] || [ "$APP_ID" = "123456" ]; then
        echo "📡 Generating new Reverb keys..."
        
        NEW_APP_ID=$(php -r "echo rand(100000, 999999);")
        NEW_APP_KEY=$(php -r "echo substr(str_replace(['/', '+', '='], '', base64_encode(random_bytes(16))), 0, 20);")
        NEW_APP_SECRET=$(php -r "echo str_replace(['/', '+', '='], '', base64_encode(random_bytes(32)));")
        
        update_env() {
            key=$1
            val=$2
            file=$3
            
            if grep -q "^$key=" "$file" 2>/dev/null; then
                # Use different sed syntax for macOS vs Linux
                if [[ "$OSTYPE" == "darwin"* ]]; then
                    sed -i '' "s|^$key=.*|$key=$val|" "$file"
                else
                    sed -i "s|^$key=.*|$key=$val|" "$file"
                fi
            else
                echo "$key=$val" >> "$file"
            fi
        }

        update_env "REVERB_APP_ID" "$NEW_APP_ID" "backend/.env"
        update_env "REVERB_APP_KEY" "$NEW_APP_KEY" "backend/.env"
        update_env "REVERB_APP_SECRET" "$NEW_APP_SECRET" "backend/.env"
        update_env "VITE_REVERB_APP_KEY" "$NEW_APP_KEY" "backend/.env"
        
        echo "✅ Generated Reverb keys: ID=$NEW_APP_ID"
    else
        NEW_APP_KEY=$APP_KEY
        echo "✅ Using existing Reverb keys"
    fi

    # Sync to Frontend folder
    echo "🔄 Syncing Reverb keys to frontend/.env..."
    if [ ! -f "frontend/.env" ]; then
        cp frontend/.env.example frontend/.env 2>/dev/null || touch frontend/.env
    fi
    
    update_env "VITE_REVERB_APP_KEY" "$NEW_APP_KEY" "frontend/.env"
    update_env "VITE_REVERB_HOST" "localhost" "frontend/.env"
    update_env "VITE_REVERB_PORT" "8080" "frontend/.env"
    update_env "VITE_REVERB_SCHEME" "http" "frontend/.env"
    update_env "VITE_API_URL" "http://localhost:8000/api" "frontend/.env"

    # Sync to Deskta folder
    echo "🔄 Syncing Reverb keys to deskta/.env..."
    if [ ! -f "deskta/.env" ]; then
        cp deskta/.env.example deskta/.env 2>/dev/null || touch deskta/.env
    fi
    
    update_env "VITE_REVERB_APP_KEY" "$NEW_APP_KEY" "deskta/.env"
    update_env "VITE_REVERB_HOST" "localhost" "deskta/.env"
    update_env "VITE_REVERB_PORT" "8080" "deskta/.env"
    update_env "VITE_REVERB_SCHEME" "http" "deskta/.env"
    update_env "VITE_API_URL" "http://localhost:8000" "deskta/.env"
    
    echo "✅ Reverb configuration synced to all apps"
fi

# Setup Frontend
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "💻 Setting up Frontend..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
cd frontend
if [ -f "./setup.sh" ]; then
    chmod +x ./setup.sh
    ./setup.sh
else
    echo "⚠️  setup.sh not found, running manual setup..."
    if command -v bun &> /dev/null; then
        bun install
    elif command -v npm &> /dev/null; then
        npm install
    fi
fi
cd ..

# Setup Deskta
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🖥️  Setting up Desktop App..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
cd deskta
if [ -f "./setup.sh" ]; then
    chmod +x ./setup.sh
    ./setup.sh
else
    echo "⚠️  setup.sh not found, running manual setup..."
    if command -v bun &> /dev/null; then
        bun install
    elif command -v npm &> /dev/null; then
        npm install
    fi
fi
cd ..

# Setup Whatekster
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📱 Setting up WhatsApp Gateway..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
cd whatekster
if [ -f "./setup.sh" ]; then
    chmod +x ./setup.sh
    ./setup.sh
else
    echo "⚠️  setup.sh not found, running manual setup..."
    
    # Create .env if not exists
    if [ ! -f ".env" ]; then
        cp .env.example .env 2>/dev/null || echo "⚠️  No .env.example found"
    fi
    
    # Create auth directory
    mkdir -p auth
    
    if command -v bun &> /dev/null; then
        bun install
    elif command -v npm &> /dev/null; then
        npm install
    fi
fi
cd ..

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✨ All systems set up successfully!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📝 Next steps:"
echo "   1. Run: ./run-dev.sh"
echo "   2. Access Frontend: http://localhost:5173"
echo "   3. Access Desktop: http://localhost:5174"
echo "   4. Backend API: http://localhost:8000"
echo ""
