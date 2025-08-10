#!/bin/bash

# Meeting Minutes Generator Startup Script
echo "🎤 Starting Meeting Minutes Generator..."

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker to continue."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose to continue."
    exit 1
fi

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp .env.example .env
    echo "⚠️  Please edit the .env file with your OpenAI API key and other configuration before continuing."
    echo "📝 Opening .env file for editing..."
    
    # Try to open with different editors
    if command -v code &> /dev/null; then
        code .env
    elif command -v nano &> /dev/null; then
        nano .env
    elif command -v vim &> /dev/null; then
        vim .env
    else
        echo "Please edit .env file manually with your preferred editor."
    fi
    
    echo "Press Enter when you've finished editing the .env file..."
    read -r
fi

# Check if OpenAI API key is set
if ! grep -q "OPENAI_API_KEY=sk-" .env; then
    echo "⚠️  OpenAI API key not found in .env file. Please add your API key."
    echo "Get your API key from: https://platform.openai.com/api-keys"
    exit 1
fi

echo "🐳 Starting Docker services..."

# Start Docker services
docker-compose up -d

# Wait for services to be ready
echo "⏳ Waiting for services to start..."
sleep 10

# Check if services are running
if ! docker-compose ps | grep -q "Up"; then
    echo "❌ Some services failed to start. Check Docker logs:"
    docker-compose logs
    exit 1
fi

echo "✅ Services started successfully!"
echo ""
echo "🌐 Application URLs:"
echo "  Frontend:   http://localhost:3000"
echo "  API:        http://localhost:3001"
echo "  n8n:        http://localhost:5678 (admin/admin123)"
echo "  Database:   localhost:5432"
echo ""
echo "📋 Next steps:"
echo "  1. Open http://localhost:5678 to configure n8n workflow"
echo "  2. Import the workflow from n8n-workflows/meeting-minutes-processor.json"
echo "  3. Configure OpenAI and PostgreSQL credentials in n8n"
echo "  4. Open http://localhost:3000 to start using the application"
echo ""
echo "📚 Documentation: ./docs/SETUP.md"
echo "🔍 API Docs: ./docs/API.md"
echo ""
echo "🎉 Meeting Minutes Generator is ready!"

# Optional: Open browser
if command -v open &> /dev/null; then
    echo "Opening application in browser..."
    open http://localhost:3000
elif command -v xdg-open &> /dev/null; then
    echo "Opening application in browser..."
    xdg-open http://localhost:3000
fi