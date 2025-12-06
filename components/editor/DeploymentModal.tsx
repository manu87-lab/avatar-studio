
"use client";

import { useState } from "react";
import { Copy, Download, Check, Globe, Code, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useEditorStore } from "@/lib/store/editorStore";
import { embedGenerator } from "@/lib/deployment/embedGenerator";

export default function DeploymentModal() {
    const { currentProject } = useEditorStore();
    const [isOpen, setIsOpen] = useState(false);
    const [copiedEmbed, setCopiedEmbed] = useState(false);
    const [copiedWidget, setCopiedWidget] = useState(false);
    const [isExporting, setIsExporting] = useState(false);

    if (!currentProject) return null;

    const embedCode = embedGenerator.generateEmbedCode(currentProject);
    const widgetCode = embedGenerator.generateWidgetCode(currentProject);

    const copyToClipboard = async (text: string, setCopied: (val: boolean) => void) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error("Failed to copy:", err);
        }
    };

    const handleDownloadStandalone = async () => {
        setIsExporting(true);
        try {
            const response = await fetch("/api/export/standalone", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(currentProject),
            });

            if (!response.ok) throw new Error("Export failed");

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `avatar-studio-${currentProject.id}.zip`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            a.remove();
        } catch (error) {
            console.error("Failed to download standalone app:", error);
        } finally {
            setIsExporting(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="flex items-center gap-2">
                    <Globe className="h-4 w-4" />
                    Deploy
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                    <DialogTitle>Deploy Your Avatar</DialogTitle>
                    <DialogDescription>
                        Choose how you want to deploy your avatar experience.
                    </DialogDescription>
                </DialogHeader>

                <Tabs defaultValue="embed" className="w-full">
                    <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="embed" className="flex items-center gap-2">
                            <Code className="h-4 w-4" />
                            Embed
                        </TabsTrigger>
                        <TabsTrigger value="widget" className="flex items-center gap-2">
                            <MessageSquareIcon className="h-4 w-4" />
                            Widget
                        </TabsTrigger>
                        <TabsTrigger value="standalone" className="flex items-center gap-2">
                            <Package className="h-4 w-4" />
                            Standalone
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="embed" className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Embed Code</Label>
                            <div className="relative">
                                <Textarea
                                    value={embedCode}
                                    readOnly
                                    className="h-[200px] font-mono text-xs resize-none bg-gray-50"
                                />
                                <Button
                                    size="icon"
                                    variant="ghost"
                                    className="absolute top-2 right-2 h-8 w-8"
                                    onClick={() => copyToClipboard(embedCode, setCopiedEmbed)}
                                >
                                    {copiedEmbed ? (
                                        <Check className="h-4 w-4 text-green-500" />
                                    ) : (
                                        <Copy className="h-4 w-4" />
                                    )}
                                </Button>
                            </div>
                            <p className="text-sm text-gray-500">
                                Copy and paste this code into your website's HTML where you want the avatar to appear.
                            </p>
                        </div>
                    </TabsContent>

                    <TabsContent value="widget" className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Widget Code</Label>
                            <div className="relative">
                                <Textarea
                                    value={widgetCode}
                                    readOnly
                                    className="h-[200px] font-mono text-xs resize-none bg-gray-50"
                                />
                                <Button
                                    size="icon"
                                    variant="ghost"
                                    className="absolute top-2 right-2 h-8 w-8"
                                    onClick={() => copyToClipboard(widgetCode, setCopiedWidget)}
                                >
                                    {copiedWidget ? (
                                        <Check className="h-4 w-4 text-green-500" />
                                    ) : (
                                        <Copy className="h-4 w-4" />
                                    )}
                                </Button>
                            </div>
                            <p className="text-sm text-gray-500">
                                Add this code to your website to show a floating chat button in the corner.
                            </p>
                        </div>
                    </TabsContent>

                    <TabsContent value="standalone" className="space-y-4 py-4">
                        <div className="flex flex-col items-center justify-center space-y-4 py-8 text-center">
                            <div className="p-4 bg-blue-50 rounded-full">
                                <Package className="h-12 w-12 text-blue-500" />
                            </div>
                            <div className="space-y-2">
                                <h3 className="font-semibold">Export as Next.js App</h3>
                                <p className="text-sm text-gray-500 max-w-xs mx-auto">
                                    Download a complete Next.js project configured with your avatar and settings. Ready to deploy to Vercel or Netlify.
                                </p>
                            </div>
                            <Button
                                onClick={handleDownloadStandalone}
                                disabled={isExporting}
                                className="w-full max-w-xs"
                            >
                                {isExporting ? (
                                    <>Downloading...</>
                                ) : (
                                    <>
                                        <Download className="mr-2 h-4 w-4" />
                                        Download ZIP
                                    </>
                                )}
                            </Button>
                        </div>
                    </TabsContent>
                </Tabs>
            </DialogContent>
        </Dialog>
    );
}

function MessageSquareIcon({ className }: { className?: string }) {
    return (
        <svg
            className={className}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
    );
}
