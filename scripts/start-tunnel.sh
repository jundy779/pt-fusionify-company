#!/bin/bash

echo "🌐 Starting Fusionify App with Cloudflare Tunnel"
echo "================================================"

# Check if cloudflared is installed
if ! command -v cloudflared &> /dev/null; then
    echo "❌ Cloudflared not found! Please install it first."
    echo "📥 Install with: brew install cloudflared (macOS) or check GitHub releases"
    exit 1
fi

echo "✅ Cloudflared found!"

# Start applications in background
echo "🚀 Starting Frontend (React App)..."
npm run preview &
FRONTEND_PID=$!
sleep 3

echo "🚀 Starting Backend (API Server)..."
node server/index.js &
BACKEND_PID=$!
sleep 3

echo "⏳ Waiting for services to start..."
sleep 5

# Check if services are running
echo "🔍 Checking services..."
if ! lsof -i :4173 &> /dev/null; then
    echo "❌ Frontend not running on port 4173"
    kill $FRONTEND_PID $BACKEND_PID 2>/dev/null
    exit 1
fi

if ! lsof -i :3001 &> /dev/null; then
    echo "❌ Backend not running on port 3001"
    kill $FRONTEND_PID $BACKEND_PID 2>/dev/null
    exit 1
fi

echo "✅ Services are running!"
echo "📱 Frontend: http://localhost:4173"
echo "🔌 Backend: http://localhost:3001"

echo ""
echo "🌐 Choose tunnel option:"
echo "1. Quick tunnel (temporary URLs)"
echo "2. Named tunnel (requires setup)"
echo "3. Exit"
echo ""

read -p "Enter your choice (1-3): " choice

case $choice in
    1)
        echo "🚀 Starting quick tunnels..."
        echo ""
        echo "📱 Frontend tunnel:"
        cloudflared tunnel --url http://localhost:4173 &
        FRONTEND_TUNNEL_PID=$!
        sleep 2
        
        echo "🔌 Backend tunnel:"
        cloudflared tunnel --url http://localhost:3001 &
        BACKEND_TUNNEL_PID=$!
        
        echo ""
        echo "✅ Tunnels started! Check the output above for URLs."
        echo "📝 Copy the URLs and update your API configuration if needed."
        echo ""
        echo "Press Ctrl+C to stop all services and tunnels."
        
        # Wait for user to stop
        trap 'echo "🛑 Stopping all services..."; kill $FRONTEND_PID $BACKEND_PID $FRONTEND_TUNNEL_PID $BACKEND_TUNNEL_PID 2>/dev/null; exit 0' INT
        wait
        ;;
    2)
        echo "🔧 Starting named tunnel..."
        echo ""
        echo "📋 Make sure you have:"
        echo "  1. Created a tunnel: cloudflared tunnel create fusionify-app"
        echo "  2. Configured DNS: cloudflared tunnel route dns fusionify-app your-domain.com"
        echo "  3. Created config file: ~/.cloudflared/config.yml"
        echo ""
        
        read -p "Continue with named tunnel? (y/n): " confirm
        if [[ $confirm != [yY] ]]; then
            echo "👋 Exiting..."
            kill $FRONTEND_PID $BACKEND_PID 2>/dev/null
            exit 0
        fi
        
        cloudflared tunnel run fusionify-app
        ;;
    3)
        echo "👋 Exiting..."
        kill $FRONTEND_PID $BACKEND_PID 2>/dev/null
        exit 0
        ;;
    *)
        echo "❌ Invalid choice! Please enter 1, 2, or 3."
        kill $FRONTEND_PID $BACKEND_PID 2>/dev/null
        exit 1
        ;;
esac

echo ""
echo "🎉 Setup complete!"
echo "📚 For more info, check CLOUDFLARE_TUNNEL_GUIDE.md"