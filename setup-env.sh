#!/bin/bash

# Setup script for OpenAI API key configuration

echo "🚀 Setting up environment for Next.js Chat App"
echo ""

# Check if .env.local already exists
if [ -f ".env.local" ]; then
    echo "⚠️  .env.local already exists. Do you want to overwrite it? (y/n)"
    read -r response
    if [[ "$response" =~ ^([yY][eE][sS]|[yY])$ ]]; then
        echo "Overwriting .env.local..."
    else
        echo "Setup cancelled. Your existing .env.local file is preserved."
        exit 0
    fi
fi

# Copy the example file
cp env.example .env.local

echo "✅ Created .env.local file"
echo ""
echo "📝 Next steps:"
echo "1. Edit .env.local and replace 'your_openai_api_key_here' with your actual OpenAI API key"
echo "2. Get your API key from: https://platform.openai.com/api-keys"
echo "3. Run 'npm run dev' to start the application"
echo ""
echo "🔒 Your API key will be stored locally and never shared"
echo ""
echo "Happy chatting! 🎉"
