# SketchSite — AI-Powered 3D Website Builder

Type a prompt. Watch an AI generate a living 3D website in seconds. Export as a single HTML file.

## Features

- **Text-to-3D**: Describe your website in plain text and get a full 3D interactive world
- **AI-Powered**: Uses Groq (LLaMA 3.3 70B) for instant scene generation
- **Three.js Renderer**: Floating glassmorphic panels, particles, ambient objects, connection lines
- **One-Click Export**: Download as a standalone HTML file that works offline
- **Gallery**: Browse and remix example 3D worlds
- **Real-time Controls**: Toggle particles, post-processing, regenerate scenes

## Tech Stack

- **Framework**: Next.js 14 (App Router) + TypeScript
- **Styling**: Tailwind CSS
- **3D Rendering**: Three.js + GSAP
- **AI**: Groq API (LLaMA 3.3 70B)
- **Icons**: Lucide React

## Setup

### Prerequisites

- Node.js 18+
- npm

### Installation

```bash
git clone https://github.com/k0-123/Sketch-Site.git
cd Sketch-Site
npm install --legacy-peer-deps
```

### Environment Variables

Create a `.env.local` file:

```
GROQ_API_KEY=your_groq_api_key_here
```

Get a free Groq API key at [console.groq.com](https://console.groq.com)

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Build

```bash
npm run build
```

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Homepage with hero + demo scene
│   ├── editor/page.tsx       # Two-panel editor with 3D canvas
│   ├── gallery/page.tsx      # Gallery of example worlds
│   ├── dashboard/page.tsx    # User's saved worlds
│   ├── view/[id]/page.tsx    # Full-screen scene viewer
│   └── api/
│       └── generate/route.ts # Groq AI generation endpoint
├── components/
│   ├── SceneViewer.tsx       # React wrapper for Three.js renderer
│   └── LoadingOverlay.tsx    # AI generation loading states
└── lib/
    ├── types.ts              # SceneJSON TypeScript types
    ├── renderer.ts           # Three.js renderer class
    ├── export.ts             # HTML export function
    ├── fallback-scene.ts     # Demo + gallery scene data
    └── utils.ts              # Utility functions
```

## Pages

| Route | Description |
|---|---|
| `/` | Homepage with hero, demo 3D scene, prompt input |
| `/editor` | Split-panel editor (prompt input + 3D canvas) |
| `/gallery` | Browse example 3D worlds with remix option |
| `/dashboard` | User's saved worlds (placeholder) |
| `/view/[id]` | Full-screen scene viewer |

## API

### POST /api/generate

Generate a 3D scene from a text prompt.

**Request:**
```json
{
  "prompt": "A cyberpunk portfolio with neon accents",
  "style": "cyberpunk"
}
```

**Response:**
```json
{
  "success": true,
  "scene": { /* SceneJSON */ },
  "generationTime": 2341
}
```

## Deployment

### Vercel

```bash
npm install -g vercel
vercel
```

Set `GROQ_API_KEY` in Vercel Environment Variables.

## License

MIT
