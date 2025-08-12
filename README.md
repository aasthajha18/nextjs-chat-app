# Next.js Chat Application

A modern, responsive chat application built with Next.js 15, TypeScript, and Tailwind CSS. Features include real-time messaging, file uploads, conversation management, and a beautiful UI that works seamlessly across desktop, tablet, and mobile devices.

## ✨ Features

### 🗨️ Chat Functionality
- **Real-time messaging** with user and assistant roles
- **AI-powered responses** using OpenAI GPT-4 via LangChain
- **Message history** with timestamps and metadata
- **Auto-scroll** to latest messages
- **Message deletion** for individual messages
- **Enter to send** with Shift+Enter for new lines

### 📁 File Upload Support
- **Multiple file formats**: PDF, DOCX, Images (JPEG, PNG, GIF, WebP), TXT, CSV, JSON, XML
- **File validation** with size limits (10MB max)
- **File preview** with icons and metadata
- **Drag & drop** support (coming soon)
- **File removal** before sending

### 💬 Conversation Management
- **Conversation history** with collapsible sidebar
- **New conversation** creation
- **Conversation switching** between multiple chats
- **Conversation deletion** (individual and bulk)
- **Persistent storage** using Zustand with localStorage
- **Auto-generated titles** from first message

### 🎨 User Interface
- **Fully responsive design** optimized for all screen sizes:
  - **Mobile** (320px+): Compact layout with collapsible sidebar
  - **Tablet** (768px+): Balanced layout with touch-friendly interface
  - **Desktop** (1024px+): Full-featured layout with persistent sidebar
- **Dark mode support** with system preference detection
- **Modern UI** with smooth animations and transitions
- **Accessible** with proper ARIA labels and keyboard navigation
- **Mobile-optimized** with adaptive text sizes and touch targets

### 🏗️ Technical Features
- **TypeScript** for type safety
- **Zustand** for state management
- **Tailwind CSS** for styling
- **LangChain** for AI integration
- **OpenAI GPT-4** for intelligent responses
- **Server-side API key configuration** for seamless user experience
- **Component modularity** with atomic design principles
- **Clean code practices** with proper separation of concerns

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- OpenAI API key

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd nextjs-chat-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure your OpenAI API key**
   
   **Option A: Using Setup Script (Easiest)**
   ```bash
   # Run the setup script
   ./setup-env.sh
   ```
   
   **Option B: Manual Environment File Setup**
   ```bash
   # Copy the example environment file
   cp env.example .env.local
   
   # Edit .env.local and replace with your actual API key
   # Replace 'your_openai_api_key_here' with your actual OpenAI API key
   ```
   
   **Option B: Direct Configuration**
   - Open `config.ts` in the root directory
   - Replace `'your_openai_api_key_here'` with your actual API key
   
   **Get your API key:**
   - Visit [OpenAI Platform](https://platform.openai.com/api-keys)
   - Create a new API key
   - Copy the key (starts with `sk-`)

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

6. **Start chatting!**
   - Users can immediately start chatting without any setup
   - All responses come from OpenAI GPT-4
   - No user configuration required

## 📁 Project Structure

```
src/
├── app/                    # Next.js app directory
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Main page
├── components/            # React components
│   ├── chat/             # Chat-specific components
│   │   ├── ChatInput.tsx
│   │   ├── ConversationHeader.tsx
│   │   └── MessageBubble.tsx
│   ├── layout/           # Layout components
│   │   └── Sidebar.tsx
│   └── ui/               # Reusable UI components
│       ├── Button.tsx
│       └── IconButton.tsx
├── store/                # State management
│   └── chatStore.ts      # Zustand store
├── types/                # TypeScript types
│   └── index.ts
└── utils/                # Utility functions
    └── fileUtils.ts      # File handling utilities
```

## 🛠️ Technology Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **State Management**: Zustand
- **Date Handling**: date-fns
- **Icons**: Heroicons (SVG)
- **Build Tool**: Turbopack

## 📱 Responsive Design

The application is fully responsive and optimized for all screen sizes:

### 📱 Mobile (320px - 767px)
- **Compact layout** with smaller text and spacing
- **Collapsible sidebar** that slides in from the left
- **Touch-friendly buttons** with appropriate sizing
- **Adaptive file previews** with truncated names
- **Optimized input area** with smaller buttons

### 📱 Tablet (768px - 1023px)
- **Balanced layout** with medium text sizes
- **Touch-friendly interface** with larger touch targets
- **Responsive sidebar** that adapts to screen size
- **Improved spacing** for better readability

### 💻 Desktop (1024px+)
- **Full-featured layout** with persistent sidebar
- **Larger text and spacing** for optimal reading
- **Hover effects** and advanced interactions
- **Maximum content width** for better readability

### 🔧 Responsive Features
- **Adaptive text sizes** (xs → sm → base → lg)
- **Flexible spacing** (p-2 → p-3 → p-4)
- **Dynamic button sizes** (sm → md → lg)
- **Smart icon scaling** (h-3 → h-4 → h-5)
- **Mobile-first approach** with progressive enhancement

## 🎯 Key Components

### ChatInput
- Text input with auto-resize
- File upload with validation
- Send button with loading states
- File attachment preview

### Sidebar
- Conversation list with metadata
- New conversation button
- Delete individual conversations
- Clear all history option

### MessageBubble
- User/assistant message styling
- File attachment display
- Message deletion
- Timestamp display

## �� Customization

### Adding New File Types
Edit `src/utils/fileUtils.ts` to add support for new file types:

```typescript
export const ACCEPTED_FILE_TYPES = [
  // Add your new MIME type here
  'application/your-new-type',
];
```

### OpenAI Configuration

**Using Environment Variables (Recommended):**
Create a `.env.local` file in the root directory:
```bash
OPENAI_API_KEY=your_actual_api_key_here
OPENAI_MODEL=gpt-4
OPENAI_TEMPERATURE=0.7
OPENAI_MAX_TOKENS=1000
```

**Direct Configuration:**
Edit `config.ts` in the root directory to configure:
- API key
- Model selection
- Temperature and token limits
- File upload settings

### Styling Customization
The application uses Tailwind CSS. Customize colors, spacing, and other design tokens in `src/app/globals.css`.

### State Management
The Zustand store in `src/store/chatStore.ts` handles all application state. Add new actions and state as needed.

## 🚀 Deployment

### Vercel (Recommended)
1. Push your code to GitHub
2. Connect your repository to Vercel
3. Deploy automatically

### Other Platforms
The application can be deployed to any platform that supports Next.js:
- Netlify
- Railway
- DigitalOcean App Platform
- AWS Amplify

## 🔮 Future Enhancements

- [ ] Real-time messaging with WebSockets
- [ ] User authentication and profiles
- [ ] Message search functionality
- [ ] Export conversations to PDF
- [ ] Voice message support
- [ ] Emoji picker
- [ ] Message reactions
- [ ] Read receipts
- [ ] Typing indicators
- [ ] File drag & drop
- [ ] Image preview in chat
- [ ] Message editing
- [ ] Conversation sharing

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) for the amazing React framework
- [Tailwind CSS](https://tailwindcss.com/) for the utility-first CSS framework
- [Zustand](https://github.com/pmndrs/zustand) for lightweight state management
- [Heroicons](https://heroicons.com/) for the beautiful icons
