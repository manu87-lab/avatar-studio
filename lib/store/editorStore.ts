import { create } from "zustand";
import { Project, FlowNode, FlowEdge } from "@/types/project";

interface EditorState {
  currentProject: Project | null;
  selectedNode: FlowNode | null;
  isPreviewMode: boolean;
  isSaving: boolean;

  // Actions
  setCurrentProject: (project: Project | null) => void;
  updateProjectName: (name: string) => void;
  updateProjectDescription: (description: string) => void;

  // Flowchart actions
  addNode: (node: FlowNode) => void;
  updateNode: (nodeId: string, data: Partial<FlowNode>) => void;
  deleteNode: (nodeId: string) => void;
  addEdge: (edge: FlowEdge) => void;
  deleteEdge: (edgeId: string) => void;

  // Selection
  selectNode: (node: FlowNode | null) => void;

  // Mode toggles
  setPreviewMode: (enabled: boolean) => void;
  setSaving: (saving: boolean) => void;
  saveProject: () => Promise<void>;
  exportProject: () => Promise<void>;
}

export const useEditorStore = create<EditorState>((set, get) => ({
  currentProject: null,
  selectedNode: null,
  isPreviewMode: false,
  isSaving: false,

  setCurrentProject: (project) => set({ currentProject: project }),

  updateProjectName: (name) =>
    set((state) => ({
      currentProject: state.currentProject
        ? { ...state.currentProject, name }
        : null,
    })),

  updateProjectDescription: (description) =>
    set((state) => ({
      currentProject: state.currentProject
        ? { ...state.currentProject, description }
        : null,
    })),

  addNode: (node) =>
    set((state) => ({
      currentProject: state.currentProject
        ? {
          ...state.currentProject,
          flowchart: {
            ...state.currentProject.flowchart,
            nodes: [...state.currentProject.flowchart.nodes, node],
          },
        }
        : null,
    })),

  updateNode: (nodeId, data) =>
    set((state) => ({
      currentProject: state.currentProject
        ? {
          ...state.currentProject,
          flowchart: {
            ...state.currentProject.flowchart,
            nodes: state.currentProject.flowchart.nodes.map((node) =>
              node.id === nodeId ? { ...node, ...data } : node
            ),
          },
        }
        : null,
      selectedNode: state.selectedNode?.id === nodeId
        ? { ...state.selectedNode, ...data }
        : state.selectedNode,
    })),

  deleteNode: (nodeId) =>
    set((state) => ({
      currentProject: state.currentProject
        ? {
          ...state.currentProject,
          flowchart: {
            ...state.currentProject.flowchart,
            nodes: state.currentProject.flowchart.nodes.filter(
              (node) => node.id !== nodeId
            ),
            edges: state.currentProject.flowchart.edges.filter(
              (edge) => edge.source !== nodeId && edge.target !== nodeId
            ),
          },
        }
        : null,
      selectedNode: state.selectedNode?.id === nodeId ? null : state.selectedNode,
    })),

  addEdge: (edge) =>
    set((state) => ({
      currentProject: state.currentProject
        ? {
          ...state.currentProject,
          flowchart: {
            ...state.currentProject.flowchart,
            edges: [...state.currentProject.flowchart.edges, edge],
          },
        }
        : null,
    })),

  deleteEdge: (edgeId) =>
    set((state) => ({
      currentProject: state.currentProject
        ? {
          ...state.currentProject,
          flowchart: {
            ...state.currentProject.flowchart,
            edges: state.currentProject.flowchart.edges.filter(
              (edge) => edge.id !== edgeId
            ),
          },
        }
        : null,
    })),

  selectNode: (node) => set({ selectedNode: node }),
  setPreviewMode: (enabled) => set({ isPreviewMode: enabled }),
  setSaving: (saving) => set({ isSaving: saving }),

  saveProject: async () => {
    set({ isSaving: true });
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      console.log("Project saved successfully");
    } catch (error) {
      console.error("Failed to save project:", error);
    } finally {
      set({ isSaving: false });
    }
  },

  exportProject: async () => {
    const { currentProject } = get();
    if (!currentProject) return;

    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(currentProject, null, 2));
      const downloadAnchorNode = document.createElement('a');
      downloadAnchorNode.setAttribute("href", dataStr);
      downloadAnchorNode.setAttribute("download", `${currentProject.name.replace(/\s+/g, '_').toLowerCase()}.json`);
      document.body.appendChild(downloadAnchorNode); // required for firefox
      downloadAnchorNode.click();
      downloadAnchorNode.remove();
    } catch (error) {
      console.error("Failed to export project:", error);
    }
  },
}));
