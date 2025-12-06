"use client";

import { useCallback } from "react";
import ReactFlow, {
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Edge,
  Node,
} from "reactflow";
import "reactflow/dist/style.css";
import { useEditorStore } from "@/lib/store/editorStore";

export default function FlowchartPanel() {
  const { currentProject, addNode, addEdge: addEdgeToStore, selectNode } = useEditorStore();

  const [nodes, setNodes, onNodesChange] = useNodesState(
    currentProject?.flowchart.nodes || []
  );
  const [edges, setEdges, onEdgesChange] = useEdgesState(
    currentProject?.flowchart.edges || []
  );

  const onConnect = useCallback(
    (params: Connection | Edge) => {
      const newEdge = {
        id: `edge-${params.source}-${params.target}`,
        source: params.source!,
        target: params.target!,
      };
      setEdges((eds) => addEdge(params, eds));
      addEdgeToStore(newEdge);
    },
    [setEdges, addEdgeToStore]
  );

  const onNodeClick = useCallback(
    (_event: React.MouseEvent, node: Node) => {
      const flowNode = currentProject?.flowchart.nodes.find((n) => n.id === node.id);
      if (flowNode) {
        selectNode(flowNode);
      }
    },
    [currentProject, selectNode]
  );

  const handleAddNode = (type: "user-input" | "ai-response" | "rule-check") => {
    const id = `${type}-${Date.now()}`;
    const label = type === "user-input" ? "User Input" : type === "ai-response" ? "AI Response" : "Rule Check";

    const newNode = {
      id,
      type,
      position: { x: Math.random() * 400, y: Math.random() * 400 },
      data: { label },
    };

    addNode(newNode);
  };

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-lg font-bold text-gray-900">Conversation Flow</h2>
        <p className="text-sm text-gray-600">Design the conversational logic</p>
      </div>

      <div className="flex-1">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={onNodeClick}
          fitView
        >
          <Controls />
          <MiniMap />
          <Background gap={12} size={1} />
        </ReactFlow>
      </div>

      <div className="p-4 border-t border-gray-200 bg-gray-50">
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => handleAddNode("user-input")}
            className="px-3 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
          >
            + User Input
          </button>
          <button
            onClick={() => handleAddNode("ai-response")}
            className="px-3 py-2 text-sm bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
          >
            + AI Response
          </button>
          <button
            onClick={() => handleAddNode("rule-check")}
            className="px-3 py-2 text-sm bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors"
          >
            + Rule Check
          </button>
        </div>
      </div>
    </div>
  );
}
