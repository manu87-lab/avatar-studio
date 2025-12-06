<!-- d4dff41b-1171-44b3-9f1a-0b2c6525c450 187c418c-147b-4677-a558-899eab32d3f6 -->
# No-Code Avatar-Driven UX Platform - Project Documentation

## Executive Summary

This document outlines the architecture and implementation plan for a no-code platform that enables UX designers and digital creatives to build, test, and deploy interactive, avatar-driven user experiences without coding. The platform bridges the gap between design tools (like Figma) and live production, allowing non-technical users to create virtual assistants, interactive onboarding guides, and personalized web journeys through a visual, drag-and-drop interface.

## Architecture Overview

### Technology Stack

**Frontend:**

- Next.js 14+ (App Router) - Server-side rendering, API routes, optimized performance
- React 18+ - Component-based UI architecture
- TypeScript - Type safety and developer experience
- Tailwind CSS - Utility-first styling
- shadcn/ui - Accessible component library
- React Flow - Visual flowchart/node editor
- Zustand - Lightweight state management

**Avatar & 3D Rendering:**

- Ready Player Me API - AI-generated avatar creation and management
- Three.js - 3D graphics library
- React Three Fiber - React renderer for Three.js
- @react-three/drei - Useful helpers for R3F
- Web Speech API / ElevenLabs - Text-to-speech synthesis
- Viseme mapping - Lip-sync animation

**Backend & Services:**

- Next.js API Routes - Serverless API endpoints
- Next.js Server Actions - Server-side mutations
- PostgreSQL - Relational database (via Supabase/Neon/Vercel Postgres)
- OpenAI GPT-4 API - LLM integration
- Anthropic Claude API - Alternative LLM provider

**Deployment & Infrastructure:**

- Vercel/Netlify - Platform hosting
- CDN - Asset delivery for generated embeds
- Environment-based configuration

### System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    User Interface Layer                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │ Editor   │  │ Preview  │  │ Projects │  │ Deploy   │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘
                            │
┌─────────────────────────────────────────────────────────────┐
│                    Application Layer                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │ Flowchart    │  │ Avatar       │  │ LLM Service  │     │
│  │ Editor       │  │ Renderer     │  │              │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │ Rule Engine  │  │ Deployment   │  │ A/B Testing  │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
                            │
┌─────────────────────────────────────────────────────────────┐
│                    API & Service Layer                       │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │ Projects│  │ LLM Proxy │  │ Avatar   │  │ Deploy   │   │
│  │ API     │  │ API       │  │ API      │  │ Webhooks │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘
                            │
┌─────────────────────────────────────────────────────────────┐
│                    External Services                         │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │PostgreSQL│  │ OpenAI   │  │ Ready    │  │ CDN/     │   │
│  │Database  │  │ /Claude  │  │ Player Me│  │ Hosting  │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## Core Components

### 1. Project Structure

```
/avatar-platform
  /app                    # Next.js app directory
    /editor              # Main editor interface
    /preview             # Preview/testing view
    /projects            # Project management
    /api                 # API routes
  /components
    /editor              # Editor-specific components
    /avatar              # Avatar rendering components
    /flowchart           # Visual logic builder
  /lib
    /services            # API integrations (LLM, Ready Player Me, etc.)
    /engine              # Rule-based logic engine
    /deployment          # Deployment generators
  /types                 # TypeScript definitions
```

### 2. Editor Interface (`/app/editor`)

- **Canvas Area**: Drag-and-drop workspace for arranging avatar and UI elements
- **Properties Panel**: Configure avatar appearance, personality traits, voice settings
- **Flowchart Editor**: Visual node-based editor for conversational logic (using React Flow)
  - Node types: User Input, AI Response, Rule Check, Action, Branch, End
  - Connections define conversation flow
- **Asset Library**: Avatar presets, backgrounds, UI components
- **Toolbar**: Save, preview, deploy, export options

### 3. Avatar System (`/components/avatar`)

- **Ready Player Me Integration**:
  - Avatar creation/selection UI
  - Avatar model loading (GLB/GLTF)
  - Three.js/React Three Fiber for 3D rendering
- **Animation & Speech**:
  - Text-to-speech synthesis (Web Speech API or ElevenLabs)
  - Lip-sync animation (using viseme mapping)
  - Idle animations, gesture triggers
- **Personality Configuration**:
  - Voice settings (pitch, speed, tone)
  - Response style (formal, casual, friendly)
  - Behavioral triggers (smile on greeting, etc.)

### 4. Conversational Logic Engine (`/lib/engine`)

- **Hybrid System**:
  - **Rule-Based**: Execute flowchart logic (if-else, branching, actions)
  - **AI/LLM**: Dynamic responses via GPT/Claude API
  - **Decision Points**: Route to AI or rule-based based on node configuration
- **Flow Execution**:
  - Parse flowchart JSON structure
  - Execute nodes sequentially
  - Handle user input collection
  - Trigger avatar animations/expressions

### 5. LLM Integration (`/lib/services/llm`)

- **OpenAI/Anthropic API wrapper**:
  - Send conversation context + personality prompts
  - Stream responses for real-time avatar speech
  - Handle rate limiting, error recovery
- **Prompt Engineering**:
  - Inject personality traits, conversation history
  - System prompts for consistent behavior

### 6. Preview & Testing (`/app/preview`)

- **Live Preview Mode**:
  - Render avatar with current project config
  - Interactive conversation testing
  - Debug mode (show active nodes, variable states)
- **A/B Testing Setup**:
  - Create variants of projects
  - Configure test parameters (traffic split, metrics)
  - Analytics dashboard

### 7. Deployment System (`/lib/deployment`)

- **Web Embed Generator**:
  - Generate standalone React component
  - Bundle with avatar assets
  - Create embeddable iframe/widget code
  - Deploy to CDN or user's hosting
- **Standalone App Builder**:
  - Export as Next.js app
  - Generate deployment configs (Vercel, Netlify)
  - Include all dependencies

### 8. Data Models (`/types`)

- **Project Schema**:
  ```typescript
  Project {
    id, name, description
    avatar: { modelUrl, appearance, personality }
    flowchart: { nodes, edges, variables }
    llmConfig: { provider, model, systemPrompt, temperature }
    deployment: { type, embedCode, standaloneUrl }
  }
  ```


### 9. Backend Services (`/app/api`)

- **Project CRUD**: Create, read, update, delete projects
- **LLM Proxy**: Secure API route for LLM calls (hide API keys)
- **Avatar Generation**: Proxy to Ready Player Me API
- **Deployment Webhooks**: Trigger deployments on save

## Implementation Phases

### Phase 1: Foundation

- Set up Next.js project with TypeScript
- Basic UI layout (editor canvas, panels)
- Project data models and database schema
- Authentication (optional: NextAuth.js)

### Phase 2: Avatar Integration

- Ready Player Me API integration
- Three.js avatar rendering component
- Basic TTS and lip-sync
- Avatar customization UI

### Phase 3: Flowchart Editor

- React Flow integration
- Node types and connections
- Flowchart JSON serialization
- Rule-based execution engine

### Phase 4: LLM Integration

- OpenAI/Anthropic API integration
- Prompt engineering for personality
- Streaming responses
- Hybrid routing (AI vs rule-based)

### Phase 5: Preview & Testing

- Preview mode implementation
- A/B testing infrastructure
- Analytics tracking

### Phase 6: Deployment

- Embed code generator
- Standalone app exporter
- Deployment automation

## Key Files to Create

1. `/app/editor/page.tsx` - Main editor interface
2. `/components/editor/FlowchartCanvas.tsx` - Visual flowchart builder
3. `/components/avatar/AvatarRenderer.tsx` - 3D avatar component
4. `/lib/engine/FlowExecutor.ts` - Rule-based logic engine
5. `/lib/services/llm.ts` - LLM API integration
6. `/lib/services/readyPlayerMe.ts` - Avatar API integration
7. `/app/api/projects/route.ts` - Project CRUD API
8. `/app/api/llm/route.ts` - LLM proxy endpoint
9. `/lib/deployment/embedGenerator.ts` - Embed code generator
10. `/types/project.ts` - TypeScript project schema

## Dependencies

```json
{
  "next": "^14.0.0",
  "react": "^18.0.0",
  "reactflow": "^11.0.0",
  "@react-three/fiber": "^8.0.0",
  "@react-three/drei": "^9.0.0",
  "three": "^0.160.0",
  "openai": "^4.0.0",
  "@anthropic-ai/sdk": "^0.0.0",
  "zustand": "^4.0.0",
  "zod": "^3.0.0"
}
```

## Environment Variables

- `OPENAI_API_KEY` / `ANTHROPIC_API_KEY`
- `READY_PLAYER_ME_API_KEY` (if required)
- `DATABASE_URL` (PostgreSQL)
- `NEXT_PUBLIC_APP_URL`

### To-dos

- [ ] Initialize Next.js 14 project with TypeScript, Tailwind CSS, and shadcn/ui component library. Set up project structure and basic routing.
- [ ] Define TypeScript types for Project, Avatar, Flowchart, and LLM config schemas. Set up database schema (PostgreSQL) for project storage.
- [ ] Build main editor interface with canvas area, properties panel, and toolbar. Implement basic drag-and-drop workspace layout.
- [ ] Integrate Ready Player Me API for avatar generation. Build Three.js avatar renderer component with React Three Fiber. Implement basic TTS and lip-sync.
- [ ] Implement React Flow-based visual flowchart editor with node types (User Input, AI Response, Rule Check, Branch, Action). Add node connection logic and JSON serialization.
- [ ] Build rule-based logic execution engine that parses flowchart JSON and executes nodes sequentially. Handle variables, conditions, and branching.
- [ ] Create LLM service wrapper for OpenAI/Anthropic APIs. Implement streaming responses, prompt engineering with personality injection, and secure API proxy route.
- [ ] Implement hybrid conversational logic that routes between AI/LLM responses and rule-based flowchart execution based on node configuration.
- [ ] Build preview/testing interface that renders avatar with current project config. Add interactive conversation testing and debug mode.
- [ ] Implement A/B testing infrastructure: variant creation, traffic splitting, metrics tracking, and analytics dashboard.
- [ ] Build embed code generator that creates standalone React component bundle. Generate iframe/widget code for web embeds.
- [ ] Create standalone app exporter that generates Next.js app with all dependencies. Add deployment configs for Vercel/Netlify.
- [ ] Implement project CRUD API routes (create, read, update, delete). Add authentication and authorization middleware.
- [ ] Polish UI/UX: add animations, improve drag-and-drop interactions, enhance properties panel, add keyboard shortcuts, and improve overall design consistency.

