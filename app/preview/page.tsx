"use client";

import { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { MessageSquare, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useEditorStore } from "@/lib/store/editorStore";
import { FlowExecutor } from "@/lib/engine/FlowExecutor";
import { ConversationMessage } from "@/types/project";
import { createSampleProject } from "@/lib/utils/sampleProject";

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

export default function PreviewPage() {
  const { currentProject, setCurrentProject } = useEditorStore();
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [executor, setExecutor] = useState<FlowExecutor | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize with sample project if no project exists
  useEffect(() => {
    if (!currentProject) {
      const sampleProject = createSampleProject();
      setCurrentProject(sampleProject);
    }
  }, [currentProject, setCurrentProject]);

  // Initialize FlowExecutor when project loads
  useEffect(() => {
    if (currentProject) {
      const newExecutor = new FlowExecutor(
        currentProject.flowchart,
        currentProject.llmConfig,
        { projectId: currentProject.id },
        currentProject.knowledgeBase
      );
      setExecutor(newExecutor);

      // Start the conversation
      startConversation(newExecutor);
    }
  }, [currentProject]);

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
    if (currentProject) {
      const newExecutor = new FlowExecutor(
        currentProject.flowchart,
        currentProject.llmConfig,
        { projectId: currentProject.id },
        currentProject.knowledgeBase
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
          <h1 className="text-2xl font-bold text-gray-900">Preview & Test</h1>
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
                <CardTitle>Avatar Preview</CardTitle>
              </CardHeader>
              <CardContent className="h-[520px]">
                <AvatarRenderer
                  config={currentProject?.avatar || {
                    appearance: { modelUrl: "" },
                    personality: { style: "friendly" },
                    voice: { provider: "web-speech", pitch: 1, speed: 1, volume: 1, language: "en-US" }
                  }}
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
                      className={`rounded-lg p-3 ${msg.role === "user"
                        ? "bg-blue-100 ml-8"
                        : "bg-gray-100 mr-8"
                        }`}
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

        {/* Debug Panel */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Debug Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Current Node</p>
                <p className="font-mono">{context?.currentNodeId || "N/A"}</p>
              </div>
              <div>
                <p className="text-gray-500">Variables</p>
                <p className="font-mono">{JSON.stringify(context?.variables || {})}</p>
              </div>
              <div>
                <p className="text-gray-500">Messages</p>
                <p className="font-mono">{messages.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
