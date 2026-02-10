@echo off
echo 🌐 Starting Fusionify App with Cloudflare Tunnel
echo ================================================

REM Check if cloudflared is installed
where cloudflared >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Cloudflared not found! Please install it first.
    echo 📥 Download from: https://github.com/cloudflare/cloudflared/releases
    pause
    exit /b 1
)

echo ✅ Cloudflared found!

REM Start applications in background
echo 🚀 Starting Frontend (React App)...
start "Frontend" cmd /c "npm run preview"
timeout /t 3 /nobreak >nul

echo 🚀 Starting Backend (API Server)...
start "Backend" cmd /c "node server/index.js"
timeout /t 3 /nobreak >nul

echo ⏳ Waiting for services to start...
timeout /t 5 /nobreak >nul

REM Check if services are running
echo 🔍 Checking services...
netstat -an | findstr :4173 >nul
if %errorlevel% neq 0 (
    echo ❌ Frontend not running on port 4173
    pause
    exit /b 1
)

netstat -an | findstr :3001 >nul
if %errorlevel% neq 0 (
    echo ❌ Backend not running on port 3001
    pause
    exit /b 1
)

echo ✅ Services are running!
echo 📱 Frontend: http://localhost:4173
echo 🔌 Backend: http://localhost:3001

echo.
echo 🌐 Choose tunnel option:
echo 1. Quick tunnel (temporary URLs)
echo 2. Named tunnel (requires setup)
echo 3. Exit
echo.

set /p choice="Enter your choice (1-3): "

if "%choice%"=="1" goto quick_tunnel
if "%choice%"=="2" goto named_tunnel
if "%choice%"=="3" goto exit
goto invalid_choice

:quick_tunnel
echo 🚀 Starting quick tunnels...
echo.
echo 📱 Frontend tunnel:
start "Frontend Tunnel" cmd /c "cloudflared tunnel --url http://localhost:4173"
timeout /t 2 /nobreak >nul

echo 🔌 Backend tunnel:
start "Backend Tunnel" cmd /c "cloudflared tunnel --url http://localhost:3001"

echo.
echo ✅ Tunnels started! Check the terminal windows for URLs.
echo 📝 Copy the URLs and update your API configuration if needed.
goto end

:named_tunnel
echo 🔧 Starting named tunnel...
echo.
echo 📋 Make sure you have:
echo   1. Created a tunnel: cloudflared tunnel create fusionify-app
echo   2. Configured DNS: cloudflared tunnel route dns fusionify-app your-domain.com
echo   3. Created config file: ~/.cloudflared/config.yml
echo.

set /p confirm="Continue with named tunnel? (y/n): "
if /i not "%confirm%"=="y" goto exit

cloudflared tunnel run fusionify-app
goto end

:invalid_choice
echo ❌ Invalid choice! Please enter 1, 2, or 3.
timeout /t 2 /nobreak >nul
goto quick_tunnel

:exit
echo 👋 Exiting...
goto end

:end
echo.
echo 🎉 Setup complete!
echo 📚 For more info, check CLOUDFLARE_TUNNEL_GUIDE.md
pause