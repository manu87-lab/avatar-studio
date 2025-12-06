import { Project } from "@/types/project";

export class EmbedGenerator {
  /**
   * Generate embeddable HTML/JS code for a project
   */
  generateEmbedCode(project: Project, options: {
    width?: string;
    height?: string;
    theme?: "light" | "dark";
  } = {}): string {
    const width = options.width || "400px";
    const height = options.height || "600px";
    const theme = options.theme || "light";

    const embedCode = `
<!-- Avatar Studio Embed -->
<div id="avatar-studio-${project.id}" style="width: ${width}; height: ${height};"></div>
<script>
  (function() {
    const config = ${JSON.stringify(project, null, 2)};
    const container = document.getElementById('avatar-studio-${project.id}');
    
    // Create iframe
    const iframe = document.createElement('iframe');
    iframe.style.width = '100%';
    iframe.style.height = '100%';
    iframe.style.border = 'none';
    iframe.style.borderRadius = '8px';
    iframe.src = '${process.env.NEXT_PUBLIC_APP_URL}/embed/${project.id}?theme=${theme}';
    
    container.appendChild(iframe);
    
    // Handle postMessage communication
    window.addEventListener('message', function(event) {
      if (event.data.type === 'avatar-studio-ready') {
        iframe.contentWindow.postMessage({
          type: 'avatar-studio-config',
          config: config
        }, '*');
      }
    });
  })();
</script>
<!-- End Avatar Studio Embed -->
    `.trim();

    return embedCode;
  }

  /**
   * Generate widget code (floating button + modal)
   */
  generateWidgetCode(project: Project, options: {
    position?: "bottom-right" | "bottom-left" | "top-right" | "top-left";
    buttonColor?: string;
    buttonText?: string;
  } = {}): string {
    const position = options.position || "bottom-right";
    const buttonColor = options.buttonColor || "#3B82F6";
    const buttonText = options.buttonText || "💬";

    const positionStyles = {
      "bottom-right": "bottom: 20px; right: 20px;",
      "bottom-left": "bottom: 20px; left: 20px;",
      "top-right": "top: 20px; right: 20px;",
      "top-left": "top: 20px; left: 20px;",
    };

    const widgetCode = `
<!-- Avatar Studio Widget -->
<div id="avatar-studio-widget-${project.id}">
  <style>
    #avatar-studio-button-${project.id} {
      position: fixed;
      ${positionStyles[position]}
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background-color: ${buttonColor};
      color: white;
      border: none;
      font-size: 24px;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      z-index: 9998;
      transition: transform 0.2s;
    }
    #avatar-studio-button-${project.id}:hover {
      transform: scale(1.1);
    }
    #avatar-studio-modal-${project.id} {
      position: fixed;
      bottom: 100px;
      right: 20px;
      width: 400px;
      height: 600px;
      background: white;
      border-radius: 12px;
      box-shadow: 0 8px 24px rgba(0,0,0,0.2);
      z-index: 9999;
      display: none;
    }
    #avatar-studio-modal-${project.id}.open {
      display: block;
    }
  </style>
  
  <button id="avatar-studio-button-${project.id}" onclick="toggleAvatarStudio()">
    ${buttonText}
  </button>
  
  <div id="avatar-studio-modal-${project.id}">
    <iframe 
      src="${process.env.NEXT_PUBLIC_APP_URL}/embed/${project.id}"
      style="width: 100%; height: 100%; border: none; border-radius: 12px;"
    ></iframe>
  </div>
  
  <script>
    function toggleAvatarStudio() {
      const modal = document.getElementById('avatar-studio-modal-${project.id}');
      modal.classList.toggle('open');
    }
  </script>
</div>
<!-- End Avatar Studio Widget -->
    `.trim();

    return widgetCode;
  }

  /**
   * Generate React component code
   */
  generateReactComponent(project: Project): string {
    const componentCode = `
import { useEffect, useRef, useState } from 'react';

interface AvatarStudioProps {
  projectId?: string;
  width?: string;
  height?: string;
  onMessage?: (message: any) => void;
}

export default function AvatarStudio({
  projectId = '${project.id}',
  width = '100%',
  height = '600px',
  onMessage
}: AvatarStudioProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data.type === 'avatar-studio-ready') {
        setIsReady(true);
        if (iframeRef.current?.contentWindow) {
          iframeRef.current.contentWindow.postMessage({
            type: 'avatar-studio-config',
            config: ${JSON.stringify(project, null, 2)}
          }, '*');
        }
      }
      
      if (onMessage) {
        onMessage(event.data);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [onMessage]);

  return (
    <div style={{ width, height }}>
      <iframe
        ref={iframeRef}
        src={\`${process.env.NEXT_PUBLIC_APP_URL}/embed/\${projectId}\`}
        style={{
          width: '100%',
          height: '100%',
          border: 'none',
          borderRadius: '8px'
        }}
      />
      {!isReady && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)'
        }}>
          Loading avatar...
        </div>
      )}
    </div>
  );
}
    `.trim();

    return componentCode;
  }

  /**
   * Generate standalone Next.js app
   */
  generateStandaloneApp(project: Project): {
    "package.json": string;
    "pages/index.tsx": string;
    "README.md": string;
  } {
    return {
      "package.json": JSON.stringify({
        name: `avatar-studio-${project.id}`,
        version: "1.0.0",
        private: true,
        scripts: {
          dev: "next dev",
          build: "next build",
          start: "next start",
        },
        dependencies: {
          next: "^14.0.0",
          react: "^18.0.0",
          "react-dom": "^18.0.0",
          three: "^0.160.0",
          "@react-three/fiber": "^8.0.0",
          "@react-three/drei": "^9.0.0",
        },
      }, null, 2),

      "pages/index.tsx": `
import dynamic from 'next/dynamic';

const AvatarExperience = dynamic(() => import('../components/AvatarExperience'), {
  ssr: false
});

export default function Home() {
  return (
    <main style={{ width: '100vw', height: '100vh' }}>
      <AvatarExperience />
    </main>
  );
}
      `.trim(),

      "README.md": `
# ${project.name}

${project.description || "Avatar-driven interactive experience"}

## Getting Started

1. Install dependencies:
\`\`\`bash
npm install
\`\`\`

2. Run the development server:
\`\`\`bash
npm run dev
\`\`\`

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deployment

Deploy to Vercel:
\`\`\`bash
npm run build
vercel --prod
\`\`\`

## Configuration

Project ID: ${project.id}
Created: ${new Date(project.createdAt).toLocaleDateString()}
      `.trim(),
    };
  }
}

export const embedGenerator = new EmbedGenerator();
