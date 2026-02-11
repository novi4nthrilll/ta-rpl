#!/bin/bash

# Verification Script - Check All Fixes
echo "🔍 Verifying All Fixes..."
echo ""

PASS=0
FAIL=0

check() {
    if [ $? -eq 0 ]; then
        echo "✅ $1"
        ((PASS++))
    else
        echo "❌ $1"
        ((FAIL++))
    fi
}

# Check 1: Backend .env exists
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📡 Backend Configuration"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
test -f backend/.env
check "Backend .env exists"

# Check 2: SQLite database configured
grep -q "DB_CONNECTION=sqlite" backend/.env 2>/dev/null
check "SQLite configured in backend/.env"

# Check 3: Reverb keys set
grep -q "REVERB_APP_KEY=BOnleSOkhYalOUWuDV3E" backend/.env 2>/dev/null
check "Reverb keys configured"

# Check 4: SQLite database file exists
test -f backend/database/database.sqlite
check "SQLite database file exists"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "💻 Frontend Configuration"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Check 5: Frontend .env exists
test -f frontend/.env
check "Frontend .env exists"

# Check 6: Frontend .env.example exists
test -f frontend/.env.example
check "Frontend .env.example exists"

# Check 7: Frontend API URL configured
grep -q "VITE_API_URL=http://localhost:8000/api" frontend/.env 2>/dev/null
check "Frontend API URL configured"

# Check 8: Frontend Reverb configured
grep -q "VITE_REVERB_APP_KEY" frontend/.env 2>/dev/null
check "Frontend Reverb configured"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🖥️  Desktop Configuration"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Check 9: Deskta .env exists
test -f deskta/.env
check "Deskta .env exists"

# Check 10: Deskta .env.example exists
test -f deskta/.env.example
check "Deskta .env.example exists"

# Check 11: Deskta API URL configured
grep -q "VITE_API_URL=http://localhost:8000" deskta/.env 2>/dev/null
check "Deskta API URL configured"

# Check 12: Deskta Reverb configured
grep -q "VITE_REVERB_APP_KEY" deskta/.env 2>/dev/null
check "Deskta Reverb configured"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📱 WhatsApp Gateway Configuration"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Check 13: Whatekster .env exists
test -f whatekster/.env
check "Whatekster .env exists"

# Check 14: Whatekster .env.example exists
test -f whatekster/.env.example
check "Whatekster .env.example exists"

# Check 15: Whatekster port configured
grep -q "PORT=3050" whatekster/.env 2>/dev/null
check "Whatekster port configured"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🔒 Security Configuration"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Check 16: CORS wildcard removed from allowed_origins
! grep -q "'allowed_origins'.*\\[.*'\\*'" backend/config/cors.php 2>/dev/null
check "CORS wildcard removed from allowed_origins"

# Check 17: Credentials support enabled
grep -q "supports_credentials.*true" backend/config/cors.php 2>/dev/null
check "CORS credentials enabled"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📄 Documentation"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Check 18: Fix documentation exists
test -f FIXES_APPLIED.md
check "FIXES_APPLIED.md exists"

# Check 19: Indonesian documentation exists
test -f HASIL_PERBAIKAN.md
check "HASIL_PERBAIKAN.md exists"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📊 VERIFICATION RESULTS"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "✅ Passed: $PASS"
echo "❌ Failed: $FAIL"
echo ""

if [ $FAIL -eq 0 ]; then
    echo "🎉 ALL CHECKS PASSED!"
    echo "✨ System is ready to use!"
    echo ""
    echo "Next steps:"
    echo "  1. Run: ./setup-all.sh (if not done yet)"
    echo "  2. Run: ./run-dev.sh"
    echo ""
    exit 0
else
    echo "⚠️  Some checks failed. Please review the issues above."
    exit 1
fi
