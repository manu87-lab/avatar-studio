"use client";

import dynamic from "next/dynamic";
import { useEditorStore } from "@/lib/store/editorStore";

// Dynamically import AvatarRenderer to avoid SSR issues with Three.js
const AvatarRenderer = dynamic(
  () => import("@/components/avatar/AvatarRenderer"),
  { 
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading 3D Avatar...</p>
        </div>
      </div>
    )
  }
);

export default function EditorCanvas() {
  const { isPreviewMode, currentProject } = useEditorStore();

  return (
    <div className="h-full flex items-center justify-center">
      {isPreviewMode ? (
        <div className="w-full h-full flex flex-col">
          <div className="p-4 bg-white border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">Preview Mode</h2>
            <p className="text-sm text-gray-600">Interact with your avatar</p>
          </div>
          <div className="flex-1 p-4">
            {currentProject?.avatar ? (
              <AvatarRenderer
                config={currentProject.avatar}
                isSpeaking={false}
                currentText=""
              />
            ) : (
              <div className="h-full flex items-center justify-center">
                <p className="text-gray-500">No avatar configured</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Canvas Area</h2>
          <p className="text-gray-600">Drag and drop UI elements here</p>
          <p className="text-sm text-gray-500 mt-2">
            Switch to Preview mode to see your avatar in action
          </p>
        </div>
      )}
    </div>
  );
}
