"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useEditorStore } from "@/lib/store/editorStore";
import AvatarSelector from "@/components/avatar/AvatarSelector";

export default function PropertiesPanel() {
  const {
    selectedNode,
    currentProject,
    setCurrentProject,
    updateProjectName,
    updateProjectDescription,
    updateNode
  } = useEditorStore();

  const handleAvatarSelected = (modelUrl: string) => {
    if (currentProject) {
      setCurrentProject({
        ...currentProject,
        avatar: {
          ...currentProject.avatar,
          appearance: {
            ...currentProject.avatar.appearance,
            modelUrl: modelUrl,
          },
        },
      });
    }
  };

  return (
    <div className="h-full p-4 space-y-4 overflow-y-auto">
      <div>
        <h2 className="text-lg font-bold text-gray-900 mb-4">Properties</h2>
      </div>

      {selectedNode ? (
        <Card>
          <CardHeader>
            <CardTitle>Node Properties</CardTitle>
            <CardDescription>Configure selected node</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Type</label>
                <p className="text-sm text-gray-600">{selectedNode.type}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Label</label>
                <input
                  type="text"
                  value={selectedNode.data.label}
                  onChange={(e) => updateNode(selectedNode.id, { data: { ...selectedNode.data, label: e.target.value } })}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Project Settings</CardTitle>
            <CardDescription>Configure your avatar project</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Name</label>
                <input
                  type="text"
                  value={currentProject?.name || ""}
                  onChange={(e) => updateProjectName(e.target.value)}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Description</label>
                <textarea
                  value={currentProject?.description || ""}
                  rows={3}
                  onChange={(e) => updateProjectDescription(e.target.value)}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Avatar Selector */}
      <AvatarSelector onAvatarSelected={handleAvatarSelected} />

      <Card>
        <CardHeader>
          <CardTitle>Avatar Configuration</CardTitle>
          <CardDescription>Customize avatar appearance and behavior</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Current Model URL</label>
              <input
                type="text"
                value={currentProject?.avatar.appearance.modelUrl || ""}
                onChange={(e) => {
                  if (currentProject) {
                    setCurrentProject({
                      ...currentProject,
                      avatar: {
                        ...currentProject.avatar,
                        appearance: {
                          ...currentProject.avatar.appearance,
                          modelUrl: e.target.value,
                        },
                      },
                    });
                  }
                }}
                placeholder="Enter model URL"
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Personality Style</label>
              <select
                value={currentProject?.avatar.personality.style || "friendly"}
                onChange={(e) => {
                  if (currentProject) {
                    setCurrentProject({
                      ...currentProject,
                      avatar: {
                        ...currentProject.avatar,
                        personality: {
                          ...currentProject.avatar.personality,
                          style: e.target.value as any,
                        },
                      },
                    });
                  }
                }}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="friendly">Friendly</option>
                <option value="professional">Professional</option>
                <option value="casual">Casual</option>
                <option value="formal">Formal</option>
                <option value="playful">Playful</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Voice Provider</label>
              <select
                value={currentProject?.avatar.voice.provider || "web-speech"}
                onChange={(e) => {
                  if (currentProject) {
                    setCurrentProject({
                      ...currentProject,
                      avatar: {
                        ...currentProject.avatar,
                        voice: {
                          ...currentProject.avatar.voice,
                          provider: e.target.value as any,
                        },
                      },
                    });
                  }
                }}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="web-speech">Web Speech API</option>
                <option value="elevenlabs">ElevenLabs</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>LLM Configuration</CardTitle>
          <CardDescription>Configure AI model settings</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Provider</label>
              <select
                value={currentProject?.llmConfig.provider || "openai"}
                onChange={(e) => {
                  if (currentProject) {
                    setCurrentProject({
                      ...currentProject,
                      llmConfig: {
                        ...currentProject.llmConfig,
                        provider: e.target.value as any,
                      },
                    });
                  }
                }}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="openai">OpenAI</option>
                <option value="anthropic">Anthropic</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Model</label>
              <input
                type="text"
                value={currentProject?.llmConfig.model || "gpt-4"}
                onChange={(e) => {
                  if (currentProject) {
                    setCurrentProject({
                      ...currentProject,
                      llmConfig: {
                        ...currentProject.llmConfig,
                        model: e.target.value,
                      },
                    });
                  }
                }}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
