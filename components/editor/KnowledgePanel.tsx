
"use client";

import { useState } from "react";
import { Plus, Trash2, FileText, Link as LinkIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useEditorStore } from "@/lib/store/editorStore";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export default function KnowledgePanel() {
    const { currentProject, setCurrentProject } = useEditorStore();
    const [isAdding, setIsAdding] = useState(false);
    const [newDocName, setNewDocName] = useState("");
    const [newDocContent, setNewDocContent] = useState("");

    if (!currentProject) return null;

    const documents = currentProject.knowledgeBase?.documents || [];

    const handleAddDocument = () => {
        if (!newDocName.trim() || !newDocContent.trim()) return;

        const newDoc = {
            id: crypto.randomUUID(),
            name: newDocName,
            content: newDocContent,
            type: "text" as const,
            enabled: true,
        };

        setCurrentProject({
            ...currentProject,
            knowledgeBase: {
                documents: [...documents, newDoc],
            },
        });

        setNewDocName("");
        setNewDocContent("");
        setIsAdding(false);
    };

    const handleDeleteDocument = (id: string) => {
        setCurrentProject({
            ...currentProject,
            knowledgeBase: {
                documents: documents.filter((doc) => doc.id !== id),
            },
        });
    };

    const toggleDocument = (id: string) => {
        setCurrentProject({
            ...currentProject,
            knowledgeBase: {
                documents: documents.map((doc) =>
                    doc.id === id ? { ...doc, enabled: !doc.enabled } : doc
                ),
            },
        });
    };

    return (
        <div className="h-full p-4 space-y-4 overflow-y-auto">
            <div>
                <h2 className="text-lg font-bold text-gray-900 mb-4">Knowledge Base</h2>
                <p className="text-sm text-gray-500 mb-4">
                    Train your avatar with custom data. The avatar will use this information to answer questions.
                </p>
            </div>

            {isAdding ? (
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Add New Document</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <Label>Name</Label>
                            <input
                                type="text"
                                value={newDocName}
                                onChange={(e) => setNewDocName(e.target.value)}
                                placeholder="e.g., Product Manual"
                                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                            />
                        </div>
                        <div>
                            <Label>Content</Label>
                            <Textarea
                                value={newDocContent}
                                onChange={(e) => setNewDocContent(e.target.value)}
                                placeholder="Paste text content here..."
                                className="mt-1 h-32"
                            />
                        </div>
                        <div className="flex gap-2 justify-end">
                            <Button variant="ghost" size="sm" onClick={() => setIsAdding(false)}>
                                Cancel
                            </Button>
                            <Button size="sm" onClick={handleAddDocument}>
                                Add Document
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            ) : (
                <Button className="w-full" onClick={() => setIsAdding(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Source
                </Button>
            )}

            <div className="space-y-3">
                {documents.map((doc) => (
                    <Card key={doc.id} className={`relative ${!doc.enabled ? "opacity-60" : ""}`}>
                        <CardContent className="p-4">
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-blue-50 rounded-lg">
                                        <FileText className="h-4 w-4 text-blue-600" />
                                    </div>
                                    <div>
                                        <h4 className="font-medium text-sm">{doc.name}</h4>
                                        <p className="text-xs text-gray-500 truncate max-w-[150px]">
                                            {doc.content.substring(0, 50)}...
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-1">
                                    <input
                                        type="checkbox"
                                        checked={doc.enabled}
                                        onChange={() => toggleDocument(doc.id)}
                                        className="mr-2"
                                    />
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                                        onClick={() => handleDeleteDocument(doc.id)}
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}

                {documents.length === 0 && !isAdding && (
                    <div className="text-center py-8 text-gray-400">
                        <p className="text-sm">No knowledge sources added yet.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
