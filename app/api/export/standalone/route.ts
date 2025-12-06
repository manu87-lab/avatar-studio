
import { NextRequest, NextResponse } from "next/server";
import JSZip from "jszip";
import fs from "fs/promises";
import path from "path";
import { Project } from "@/types/project";

export async function POST(req: NextRequest) {
    try {
        const project: Project = await req.json();
        const zip = new JSZip();

        // 1. Generate Root Files
        const packageJson = {
            name: `avatar-studio-${project.id}`,
            version: "1.0.0",
            private: true,
            scripts: {
                dev: "next dev",
                build: "next build",
                start: "next start",
                lint: "next lint"
            },
            dependencies: {
                "next": "^14.2.0",
                "react": "^18.3.0",
                "react-dom": "^18.3.0",
                "three": "^0.163.0",
                "@react-three/fiber": "^8.16.0",
                "@react-three/drei": "^9.105.0",
                "lucide-react": "^0.378.0",
                "clsx": "^2.1.0",
                "tailwind-merge": "^2.3.0",
                "tailwindcss-animate": "^1.0.7",
                "@radix-ui/react-slot": "^1.2.4",
                "class-variance-authority": "^0.7.0",
                "openai": "^4.33.0",
                "@anthropic-ai/sdk": "^0.20.0"
            },
            devDependencies: {
                "typescript": "^5.4.0",
                "@types/node": "^20.12.0",
                "@types/react": "^18.3.0",
                "@types/react-dom": "^18.3.0",
                "@types/three": "^0.163.0",
                "autoprefixer": "^10.4.0",
                "postcss": "^8.4.0",
                "tailwindcss": "^3.4.0",
                "eslint": "^8.57.0",
                "eslint-config-next": "^14.2.0"
            }
        };

        zip.file("package.json", JSON.stringify(packageJson, null, 2));
        zip.file("README.md", `# ${project.name}\n\n${project.description || "Avatar-driven interactive experience"}\n\n## Getting Started\n\n1. Install dependencies:\n\`\`\`bash\nnpm install\n\`\`\`\n\n2. Run the development server:\n\`\`\`bash\nnpm run dev\n\`\`\`\n\n3. Open [http://localhost:3000](http://localhost:3000) in your browser.`);
        zip.file("tsconfig.json", await fs.readFile(path.join(process.cwd(), "tsconfig.json"), "utf-8"));
        zip.file("tailwind.config.js", await fs.readFile(path.join(process.cwd(), "tailwind.config.js"), "utf-8"));
        zip.file("postcss.config.js", await fs.readFile(path.join(process.cwd(), "postcss.config.js"), "utf-8"));
        zip.file(".gitignore", await fs.readFile(path.join(process.cwd(), ".gitignore"), "utf-8"));

        // 2. App Directory
        const appDir = zip.folder("app");
        if (appDir) {
            appDir.file("layout.tsx", `
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "${project.name}",
  description: "${project.description || 'Created with Avatar Studio'}",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
      `.trim());

            appDir.file("page.tsx", `
"use client";

import dynamic from 'next/dynamic';
import projectConfig from '../project.json';

const AvatarExperience = dynamic(() => import('../components/AvatarExperience'), {
  ssr: false
});

export default function Home() {
  return (
    <main className="w-screen h-screen overflow-hidden bg-gray-50">
      <AvatarExperience project={projectConfig as any} />
    </main>
  );
}
      `.trim());

            appDir.file("globals.css", await fs.readFile(path.join(process.cwd(), "app/globals.css"), "utf-8"));
        }

        // 3. Project Config
        zip.file("project.json", JSON.stringify(project, null, 2));

        // 4. Components
        const componentsDir = zip.folder("components");
        const uiDir = componentsDir?.folder("ui");
        const avatarDir = componentsDir?.folder("avatar");

        // Copy UI components
        if (uiDir) {
            uiDir.file("button.tsx", await fs.readFile(path.join(process.cwd(), "components/ui/button.tsx"), "utf-8"));
            uiDir.file("card.tsx", await fs.readFile(path.join(process.cwd(), "components/ui/card.tsx"), "utf-8"));
        }

        // Copy Avatar components
        if (avatarDir) {
            avatarDir.file("AvatarRenderer.tsx", await fs.readFile(path.join(process.cwd(), "components/avatar/AvatarRenderer.tsx"), "utf-8"));
            // Check if AvatarModel exists and copy it
            try {
                const avatarModelContent = await fs.readFile(path.join(process.cwd(), "components/avatar/AvatarModel.tsx"), "utf-8");
                avatarDir.file("AvatarModel.tsx", avatarModelContent);
            } catch (e) {
                console.warn("AvatarModel.tsx not found, skipping");
            }
        }

        // Create AvatarExperience.tsx
        if (componentsDir) {
            componentsDir.file("AvatarExperience.tsx", `
"use client";

import { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { MessageSquare, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FlowExecutor } from "@/lib/engine/FlowExecutor";
import { ConversationMessage, Project } from "@/types/project";

// Dynamically import AvatarRenderer to avoid SSR issues
const AvatarRenderer = dynamic(
  () => import("@/components/avatar/AvatarRenderer"),
  {
    ssr: false,
    loading: () => (
      <div className="h-full flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }
);

interface AvatarExperienceProps {
  project: Project;
}

export default function AvatarExperience({ project }: AvatarExperienceProps) {
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [executor, setExecutor] = useState<FlowExecutor | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize FlowExecutor when project loads
  useEffect(() => {
    if (project) {
      const newExecutor = new FlowExecutor(
        project.flowchart,
        project.llmConfig,
        { projectId: project.id }
      );
      setExecutor(newExecutor);

      // Start the conversation
      startConversation(newExecutor);
    }
  }, [project]);

  // Auto-scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const startConversation = async (exec: FlowExecutor) => {
    try {
      const response = await exec.start();
      if (response) {
        const initialMessage: ConversationMessage = {
          id: crypto.randomUUID(),
          role: "assistant",
          content: response,
          timestamp: new Date(),
        };
        setMessages([initialMessage]);
      }
    } catch (error) {
      console.error("Error starting conversation:", error);
    }
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || !executor) return;

    const userMessage: ConversationMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: inputValue,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);
    setIsSpeaking(true);

    try {
      const response = await executor.processUserInput(inputValue);

      if (response) {
        const assistantMessage: ConversationMessage = {
          id: crypto.randomUUID(),
          role: "assistant",
          content: response,
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, assistantMessage]);
      }
    } catch (error) {
      console.error("Error processing message:", error);
      const errorMessage: ConversationMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: "Sorry, I encountered an error. Please try again.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      setTimeout(() => setIsSpeaking(false), 2000);
    }
  };

  const handleReload = () => {
    setMessages([]);
    if (project) {
      const newExecutor = new FlowExecutor(
        project.flowchart,
        project.llmConfig,
        { projectId: project.id }
      );
      setExecutor(newExecutor);
      startConversation(newExecutor);
    }
  };

  const context = executor?.getContext();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-8 px-4">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
          <Button variant="outline" className="flex items-center gap-2" onClick={handleReload}>
            <RefreshCw className="h-4 w-4" />
            Reload
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Avatar Preview Area */}
          <div className="lg:col-span-2">
            <Card className="h-[600px]">
              <CardHeader>
                <CardTitle>Avatar</CardTitle>
              </CardHeader>
              <CardContent className="h-[520px]">
                <AvatarRenderer
                  config={project.avatar}
                  isSpeaking={isSpeaking}
                  currentText={messages[messages.length - 1]?.content || ""}
                />
              </CardContent>
            </Card>
          </div>

          {/* Chat Interface */}
          <div>
            <Card className="h-[600px] flex flex-col">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Conversation
                </CardTitle>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col">
                <div className="flex-1 overflow-y-auto mb-4 space-y-4">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={\`rounded-lg p-3 \${msg.role === "user"
                        ? "bg-blue-100 ml-8"
                        : "bg-gray-100 mr-8"
                        }\`}
                    >
                      <p className="text-sm text-gray-700">{msg.content}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(msg.timestamp).toLocaleTimeString()}
                      </p>
                    </div>
                  ))}
                  {isLoading && (
                    <div className="bg-gray-100 rounded-lg p-3 mr-8">
                      <p className="text-sm text-gray-700">Typing...</p>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                <div className="border-t pt-4">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                      placeholder="Type your message..."
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      disabled={isLoading}
                    />
                    <Button onClick={handleSendMessage} disabled={isLoading || !inputValue.trim()}>
                      Send
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
      `.trim());
        }

        // 5. Lib & Types
        const libDir = zip.folder("lib");
        const engineDir = libDir?.folder("engine");
        const servicesDir = libDir?.folder("services");
        const typesDir = zip.folder("types");

        if (libDir) {
            libDir.file("utils.ts", await fs.readFile(path.join(process.cwd(), "lib/utils.ts"), "utf-8"));
        }
        if (engineDir) {
            engineDir.file("FlowExecutor.ts", await fs.readFile(path.join(process.cwd(), "lib/engine/FlowExecutor.ts"), "utf-8"));
        }
        // We might need llm.ts if FlowExecutor uses it. FlowExecutor uses LLM service.
        // Let's check FlowExecutor imports.
        // Assuming FlowExecutor imports from @/lib/services/llm
        if (servicesDir) {
            try {
                servicesDir.file("llm.ts", await fs.readFile(path.join(process.cwd(), "lib/services/llm.ts"), "utf-8"));
            } catch (e) {
                console.warn("llm.ts not found");
            }
        }

        if (typesDir) {
            typesDir.file("project.ts", await fs.readFile(path.join(process.cwd(), "types/project.ts"), "utf-8"));
        }

        // Generate ZIP
        const content = await zip.generateAsync({ type: "blob" });
        const buffer = Buffer.from(await content.arrayBuffer());

        return new NextResponse(buffer, {
            headers: {
                "Content-Type": "application/zip",
                "Content-Disposition": `attachment; filename="avatar-studio-${project.id}.zip"`,
            },
        });

    } catch (error) {
        console.error("Export error:", error);
        return NextResponse.json({ error: "Failed to export project" }, { status: 500 });
    }
}
