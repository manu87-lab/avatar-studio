"use client";

import { Save, Play, Download, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEditorStore } from "@/lib/store/editorStore";

import DeploymentModal from "@/components/editor/DeploymentModal";

export default function EditorToolbar() {
  const { currentProject, isPreviewMode, setPreviewMode, isSaving, saveProject, exportProject } = useEditorStore();

  const handleSave = async () => {
    await saveProject();
  };

  const handlePreview = () => {
    setPreviewMode(!isPreviewMode);
  };

  const handleExport = async () => {
    await exportProject();
  };

  return (
    <div className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
      <div className="flex items-center space-x-4">
        <h1 className="text-xl font-bold text-gray-900">Avatar Studio</h1>
        <span className="text-gray-400">|</span>
        <input
          type="text"
          value={currentProject?.name || "Untitled Project"}
          onChange={(e) => {
            const { updateProjectName } = useEditorStore.getState();
            updateProjectName(e.target.value);
          }}
          className="text-lg font-medium text-gray-700 bg-transparent border-none focus:outline-none focus:ring-2 focus:ring-blue-500 rounded px-2"
        />
      </div>

      <div className="flex items-center space-x-2">
        <Button
          variant="outline"
          size="sm"
          onClick={handlePreview}
          className="flex items-center gap-2"
        >
          <Play className="h-4 w-4" />
          {isPreviewMode ? "Edit" : "Preview"}
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={handleSave}
          disabled={isSaving}
          className="flex items-center gap-2"
        >
          <Save className="h-4 w-4" />
          {isSaving ? "Saving..." : "Save Project"}
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={handleExport}
          className="flex items-center gap-2"
        >
          <Download className="h-4 w-4" />
          Export JSON
        </Button>

        <DeploymentModal />

        <Button
          variant="ghost"
          size="sm"
          className="flex items-center gap-2"
        >
          <Settings className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
