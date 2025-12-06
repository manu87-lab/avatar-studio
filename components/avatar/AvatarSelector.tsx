"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { readyPlayerMeService } from "@/lib/services/readyPlayerMe";
import { useEditorStore } from "@/lib/store/editorStore";

interface AvatarSelectorProps {
  onAvatarSelected: (modelUrl: string) => void;
}

export default function AvatarSelector({ onAvatarSelected }: AvatarSelectorProps) {
  const [showIframe, setShowIframe] = useState(false);
  const [iframeUrl, setIframeUrl] = useState("");
  const [selectedAvatarUrl, setSelectedAvatarUrl] = useState("");

  const handleOpenCreator = () => {
    const url = readyPlayerMeService.generateIframeUrl({
      bodyType: "halfbody",
      language: "en",
    });
    setIframeUrl(url);
    setShowIframe(true);
  };

  const handleMessage = (event: MessageEvent) => {
    if (event.data?.source !== "readyplayerme") return;

    // When avatar is created/selected
    if (event.data.eventName === "v1.avatar.exported") {
      const avatarUrl = event.data.data.url;
      const modelUrl = readyPlayerMeService.getAvatarWithVisemes(
        readyPlayerMeService.extractAvatarId(avatarUrl) || ""
      );

      setSelectedAvatarUrl(modelUrl);
      setShowIframe(false);
      onAvatarSelected(modelUrl);
    }
  };

  // Preset avatars for quick selection
  const presetAvatars = [
    {
      id: "preset-1",
      name: "Professional Male",
      thumbnail: "https://via.placeholder.com/150?text=Male+Avatar",
      modelUrl: "",
    },
    {
      id: "preset-2",
      name: "Professional Female",
      thumbnail: "https://via.placeholder.com/150?text=Female+Avatar",
      modelUrl: "",
    },
    {
      id: "preset-3",
      name: "Casual Male",
      thumbnail: "https://via.placeholder.com/150?text=Casual+Male",
      modelUrl: "",
    },
    {
      id: "preset-4",
      name: "Casual Female",
      thumbnail: "https://via.placeholder.com/150?text=Casual+Female",
      modelUrl: "",
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Select or Create Avatar</CardTitle>
        <CardDescription>
          Choose from presets or create a custom avatar with Ready Player Me
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Create Custom Avatar Button */}
        <Button
          onClick={handleOpenCreator}
          className="w-full h-auto whitespace-normal py-3 text-center"
          variant="default"
        >
          Create Custom Avatar
        </Button>

        {/* Selected Avatar Display */}
        {selectedAvatarUrl && (
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg space-y-3">
            <div>
              <p className="text-sm text-green-800 font-medium">Avatar Selected!</p>
              <p className="text-xs text-green-600 mt-1 break-all">{selectedAvatarUrl}</p>
            </div>
            <Button
              onClick={() => useEditorStore.getState().saveProject()}
              disabled={useEditorStore.getState().isSaving}
              size="sm"
              className="w-full bg-green-600 hover:bg-green-700 text-white"
            >
              {useEditorStore.getState().isSaving ? "Saving..." : "Save Project"}
            </Button>
          </div>
        )}

        {/* Preset Avatars */}
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-3">Quick Select Presets</h3>
          <div className="grid grid-cols-2 gap-3">
            {presetAvatars.map((avatar) => (
              <button
                key={avatar.id}
                onClick={() => onAvatarSelected(avatar.modelUrl)}
                className="p-3 border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors"
              >
                <div className="aspect-square bg-gray-200 rounded-md mb-2 flex items-center justify-center">
                  <span className="text-xs text-gray-500">{avatar.name}</span>
                </div>
                <p className="text-xs font-medium text-gray-700">{avatar.name}</p>
              </button>
            ))}
          </div>
        </div>

        {/* URL Input */}
        <div>
          <label className="text-sm font-medium text-gray-700 block mb-2">
            Or paste Ready Player Me avatar URL:
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="https://models.readyplayer.me/..."
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              onKeyPress={(e) => {
                if (e.key === "Enter") {
                  const url = (e.target as HTMLInputElement).value;
                  if (readyPlayerMeService.isValidAvatarUrl(url)) {
                    onAvatarSelected(url);
                    setSelectedAvatarUrl(url);
                  } else {
                    alert("Invalid Ready Player Me URL");
                  }
                }
              }}
            />
          </div>
          <p className="text-xs text-gray-500 mt-1">Press Enter to apply</p>
        </div>

        {/* Ready Player Me iframe */}
        {showIframe && (
          <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg w-full max-w-4xl h-[80vh] flex flex-col relative shadow-xl">
              <div className="flex justify-between items-center p-4 border-b">
                <h3 className="font-semibold text-lg">Avatar Creator</h3>
                <button
                  onClick={() => setShowIframe(false)}
                  className="px-4 py-2 bg-red-50 text-red-600 rounded-md hover:bg-red-100 transition-colors text-sm font-medium"
                >
                  Close
                </button>
              </div>
              <div className="flex-1 relative overflow-hidden bg-gray-50">
                <iframe
                  src={iframeUrl}
                  className="w-full h-full border-none"
                  allow="camera *; microphone *"
                  onLoad={() => {
                    window.addEventListener("message", handleMessage);
                  }}
                />
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
