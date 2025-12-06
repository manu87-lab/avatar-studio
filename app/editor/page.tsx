"use client";

import { useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useEditorStore } from "@/lib/store/editorStore";
import EditorToolbar from "@/components/editor/EditorToolbar";
import EditorCanvas from "@/components/editor/EditorCanvas";
import PropertiesPanel from "@/components/editor/PropertiesPanel";
import FlowchartPanel from "@/components/editor/FlowchartPanel";
import { getMockProject } from "@/lib/utils/mockProjects";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import KnowledgePanel from "@/components/editor/KnowledgePanel";

function EditorContent() {
  const { currentProject, setCurrentProject } = useEditorStore();
  const searchParams = useSearchParams();
  const projectId = searchParams.get("project");

  useEffect(() => {
    // If a project ID is provided in the URL, try to load it
    if (projectId) {
      const mockProject = getMockProject(projectId);
      if (mockProject) {
        setCurrentProject(mockProject);
        return;
      }
    }

    // Initialize with a default project if none exists and no ID provided (or ID not found)
    if (!currentProject) {
      const defaultProject = {
        id: crypto.randomUUID(),
        name: "Untitled Project",
        description: "",
        avatar: {
          appearance: {
            modelUrl: "",
            gender: "neutral" as const,
          },
          personality: {
            style: "friendly" as const,
          },
          voice: {
            provider: "web-speech" as const,
            pitch: 1,
            speed: 1,
            volume: 1,
            language: "en-US",
          },
        },
        flowchart: {
          nodes: [
            {
              id: "start-node",
              type: "start" as const,
              position: { x: 250, y: 50 },
              data: { label: "Start" },
            },
          ],
          edges: [],
        },
        llmConfig: {
          provider: "openai" as const,
          model: "gpt-4",
          systemPrompt: "You are a helpful assistant.",
          temperature: 0.7,
        },
        knowledgeBase: {
          documents: [],
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setCurrentProject(defaultProject);
    }
  }, [projectId, setCurrentProject]);

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Toolbar */}
      <EditorToolbar />

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Flowchart Editor */}
        <div className="w-2/3 border-r border-gray-200 bg-white">
          <FlowchartPanel />
        </div>

        {/* Center Panel - Canvas/Preview */}
        <div className="flex-1 bg-gray-100">
          <EditorCanvas />
        </div>

        {/* Right Panel - Properties & Knowledge */}
        <div className="w-80 border-l border-gray-200 bg-white">
          <Tabs defaultValue="properties" className="h-full flex flex-col">
            <TabsList className="w-full justify-start rounded-none border-b px-4 h-12 bg-white">
              <TabsTrigger value="properties" className="data-[state=active]:bg-gray-100">Properties</TabsTrigger>
              <TabsTrigger value="knowledge" className="data-[state=active]:bg-gray-100">Knowledge</TabsTrigger>
            </TabsList>
            <TabsContent value="properties" className="flex-1 overflow-hidden m-0">
              <PropertiesPanel />
            </TabsContent>
            <TabsContent value="knowledge" className="flex-1 overflow-hidden m-0">
              <KnowledgePanel />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

export default function EditorPage() {
  return (
    <Suspense fallback={<div className="h-screen flex items-center justify-center">Loading editor...</div>}>
      <EditorContent />
    </Suspense>
  );
}
