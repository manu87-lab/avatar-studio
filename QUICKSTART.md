# Quick Start Guide 🚀

## 5-Minute Setup

### 1. Install Dependencies (if not done)
```bash
npm install
```

### 2. Set Up Environment
```bash
# Copy example env file
cp .env.example .env

# Edit .env with your API keys (optional for initial testing)
# At minimum, add:
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Start Development Server
```bash
npm run dev
```

### 4. Open in Browser
Navigate to: **http://localhost:3000**

---

## First Project in 2 Minutes

### Step 1: Navigate to Editor
Click "Open Editor" button on home page, or go to:
```
http://localhost:3000/editor
```

### Step 2: View the Default Project
You'll see:
- **Left Panel**: Flowchart editor with a "Start" node
- **Center Panel**: Canvas/preview area
- **Right Panel**: Properties and configuration

### Step 3: Test Preview Mode
1. Click the "Preview" button in toolbar
2. See the canvas switch to preview mode
3. Click "Edit" to return to editor mode

### Step 4: Explore Properties
Scroll through the right panel to see:
- Project Settings
- Avatar Configuration
- LLM Configuration

---

## Key Features Tour

### 🎨 Editor Interface
**Location**: `/editor`
- **Toolbar**: Save, Preview, Export buttons
- **Flowchart**: Visual conversation designer
- **Canvas**: Avatar preview area
- **Properties**: Configuration panel

### 📁 Projects Page
**Location**: `/projects`
- View all your projects
- Create new projects
- Open existing projects

### 🔍 Preview Mode
**Location**: `/preview` or toggle in editor
- Test avatar interactions
- Debug conversation flow
- View conversation history

---

## Creating Your First Conversation

### 1. Add Nodes to Flowchart
Currently using React Flow. To add nodes programmatically:

```typescript
// In FlowchartPanel.tsx, add button handlers:
const handleAddNode = (type: NodeType) => {
  const newNode: FlowNode = {
    id: `node-${Date.now()}`,
    type: type,
    position: { x: 250, y: 200 },
    data: {
      label: `New ${type} node`,
    },
  };
  addNode(newNode);
};
```

### 2. Connect Nodes
- Drag from one node's edge to another
- Creates conversation flow
- Defines logic path

### 3. Configure AI Response
In properties panel (when AI node selected):
- Set response prompt
- Configure personality
- Adjust temperature

### 4. Test in Preview
Click "Preview" to interact with your avatar

---

## Common Tasks

### Adding API Keys

Edit `.env`:
```env
# For AI responses
OPENAI_API_KEY=sk-...your-key...

# Optional: For Claude
ANTHROPIC_API_KEY=sk-ant-...your-key...
```

### Changing Default Project

Edit `/app/editor/page.tsx`:
```typescript
const defaultProject = {
  name: "Your Project Name",
  description: "Your description",
  // ... customize defaults
};
```

### Customizing Colors

Edit `/tailwind.config.js`:
```javascript
theme: {
  extend: {
    colors: {
      primary: {
        DEFAULT: "hsl(221.2 83.2% 53.3%)", // Change this
      },
    },
  },
}
```

---

## Testing Without API Keys

You can explore the UI without API keys:

1. ✅ View all pages
2. ✅ Explore editor interface
3. ✅ Create flowcharts visually
4. ✅ Adjust settings
5. ❌ AI responses won't work (requires OpenAI/Anthropic key)
6. ❌ Avatar rendering not yet implemented

---

## Project Structure Reference

```
/app
  /editor          → Main editor (START HERE)
  /projects        → Project list
  /preview         → Testing interface
  /api             → Backend routes

/components
  /editor          → Editor UI components
  /ui              → Reusable components

/lib
  /services        → LLM, Avatar services
  /engine          → Flow executor
  /store           → State management

/types
  project.ts       → TypeScript definitions
```

---

## Troubleshooting

### Port 3000 Already in Use
```bash
# Kill existing process or use different port
npm run dev -- -p 3001
```

### Dependencies Not Installing
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### TypeScript Errors
```bash
# Rebuild TypeScript
npm run build
```

### Changes Not Reflecting
```bash
# Hard refresh: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
# Or restart dev server
```

---

## Next Steps

### For Developers:
1. Review `/IMPLEMENTATION.md` for technical details
2. Check `/types/project.ts` for data structures
3. Explore `/lib/services` for API integrations
4. Read inline code comments

### For Designers:
1. Customize styles in `/app/globals.css`
2. Modify components in `/components/editor`
3. Adjust layouts in page files
4. Update Tailwind config for brand colors

### For Product Managers:
1. Test user flows in `/editor` and `/preview`
2. Review feature completeness
3. Plan integration with existing systems
4. Define success metrics

---

## Getting Help

### Check These First:
1. 📖 **README.md** - Full documentation
2. 📋 **IMPLEMENTATION.md** - Technical details
3. 💬 **Code Comments** - Inline documentation

### Common Questions:

**Q: Do I need API keys to start?**
A: No, you can explore the UI without keys. Add them when ready to test AI features.

**Q: Where are projects saved?**
A: Currently in memory (resets on restart). Add database integration for persistence.

**Q: Can I customize the avatar?**
A: Yes! Avatar renderer needs implementation. See Ready Player Me integration in `/lib/services/readyPlayerMe.ts`.

**Q: How do I deploy?**
A: Build with `npm run build` then deploy to Vercel, Netlify, or any Node.js host.

---

## Success Checklist

- [x] Project initialized
- [x] Dependencies installed
- [x] Dev server running
- [ ] Environment variables configured
- [ ] First project created
- [ ] API keys added (when ready)
- [ ] Custom styling applied
- [ ] Ready for production features

---

**You're all set!** Start building at http://localhost:3000 🎉
