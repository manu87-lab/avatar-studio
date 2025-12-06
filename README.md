# Avatar Studio - No-Code Avatar-Driven UX Platform

A comprehensive platform for building interactive, avatar-driven user experiences without coding. Create virtual assistants, interactive onboarding guides, and personalized web journeys through an intuitive visual interface.

## 🚀 Features

- **Visual Flowchart Editor** - Design conversational logic with drag-and-drop nodes
- **3D Avatar Integration** - Ready Player Me avatars with lip-sync and animations
- **AI-Powered Conversations** - OpenAI GPT-4 and Anthropic Claude integration
- **Real-time Preview** - Test your avatar experiences instantly
- **Multiple Deployment Options** - Embed code, widgets, or standalone apps
- **A/B Testing** - Test different variants and optimize performance
- **No-Code Interface** - Perfect for UX designers and digital creatives

## 📋 Prerequisites

- Node.js 18+ and npm
- OpenAI API key (for GPT-4 integration)
- Anthropic API key (optional, for Claude integration)
- Ready Player Me account (optional, for custom avatars)

## 🛠️ Installation

1. **Clone or navigate to the project directory:**
   ```bash
   cd avatarstudio
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   Copy `.env.example` to `.env` and fill in your API keys:
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` with your actual API keys:
   ```env
   OPENAI_API_KEY=your_openai_api_key_here
   ANTHROPIC_API_KEY=your_anthropic_api_key_here
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```

5. **Open your browser:**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
/app                    # Next.js app directory
  /editor              # Main editor interface
  /preview             # Preview/testing view
  /projects            # Project management
  /api                 # API routes
    /projects          # Project CRUD operations
    /llm               # LLM proxy endpoints
    /avatar            # Avatar service endpoints
/components
  /editor              # Editor-specific components
  /avatar              # Avatar rendering components
  /flowchart           # Visual logic builder
  /ui                  # Reusable UI components
/lib
  /services            # API integrations (LLM, Ready Player Me)
  /engine              # Rule-based logic engine
  /deployment          # Deployment generators
  /store               # Zustand state management
/types                 # TypeScript definitions
```

## 🎯 Getting Started

### Creating Your First Project

1. **Start the App**: Run `npm run dev` and open http://localhost:3000
2. **Create New Project**: Click "Open Editor" or navigate to the Projects page
3. **Design Conversation Flow**: Use the flowchart editor to create conversation nodes
4. **Configure Avatar**: Customize appearance and personality in the properties panel
5. **Test**: Switch to Preview mode to interact with your avatar
6. **Deploy**: Export as embed code or standalone application

### Node Types

- **Start Node** - Entry point of the conversation
- **User Input** - Collects input from users
- **AI Response** - Generates intelligent responses using LLM
- **Rule Check** - Conditional branching based on variables
- **Action** - Performs actions like setting variables
- **End** - Terminates the conversation

## 🔌 API Endpoints

### Projects API
- `GET /api/projects` - List all projects
- `POST /api/projects` - Create new project
- `GET /api/projects/[id]` - Get project by ID
- `PUT /api/projects/[id]` - Update project
- `DELETE /api/projects/[id]` - Delete project

### LLM API
- `POST /api/llm` - Generate AI response
- `POST /api/llm/stream` - Stream AI response

### Avatar API
- `GET /api/avatar/iframe-url` - Get Ready Player Me iframe URL
- `POST /api/avatar/validate` - Validate avatar URL

## 🎨 Customization

### Avatar Personality Styles
- **Friendly** - Warm, approachable, casual
- **Professional** - Formal, business-oriented
- **Casual** - Relaxed, conversational
- **Formal** - Traditional, respectful
- **Playful** - Fun, energetic, humorous

### Voice Providers
- **Web Speech API** - Built-in browser TTS (free)
- **ElevenLabs** - High-quality AI voice synthesis (requires API key)

## 🚀 Deployment

### Embed Code
Generate embeddable HTML/JS code for any website:
```javascript
// Generated code can be copied from the editor
<div id="avatar-studio-embed"></div>
<script src="...embed code..."></script>
```

### Widget
Floating chat button with modal:
```javascript
// Widget code appears in bottom-right corner
<script src="...widget code..."></script>
```

### Standalone App
Export as complete Next.js application for full customization.

## 🧪 Development

### Run Development Server
```bash
npm run dev
```

### Build for Production
```bash
npm run build
```

### Start Production Server
```bash
npm start
```

### Lint Code
```bash
npm run lint
```

## 📚 Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui
- **3D Graphics**: Three.js, React Three Fiber, @react-three/drei
- **Flowchart**: React Flow
- **State Management**: Zustand
- **Validation**: Zod
- **AI/LLM**: OpenAI API, Anthropic API
- **Avatars**: Ready Player Me

## 🔐 Security Notes

- Never commit `.env` files with real API keys
- API keys are proxied through Next.js API routes (not exposed to client)
- Implement authentication before production deployment
- Consider rate limiting for API endpoints

## 🤝 Contributing

This is a comprehensive starter template. Feel free to extend and customize:

1. Add database integration (PostgreSQL, Supabase, etc.)
2. Implement authentication (NextAuth.js)
3. Add analytics tracking
4. Create custom node types
5. Build additional deployment targets

## 📝 License

MIT License - feel free to use this project as a foundation for your own applications.

## 🐛 Known Limitations

- In-memory storage (projects not persisted) - Add database integration
- Basic authentication not implemented - Add NextAuth.js
- Avatar rendering is placeholder - Implement Three.js renderer
- TTS integration is basic - Enhance with ElevenLabs

## 📞 Support

For questions or issues:
1. Check the documentation in `/docs`
2. Review the code examples
3. Open an issue on GitHub

---

Built with ❤️ using Next.js, React, and Three.js
