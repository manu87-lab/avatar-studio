import { Project } from "@/types/project";

export const MOCK_PROJECTS: Record<string, Project> = {
    "1": {
        id: "1",
        name: "Welcome Bot",
        description: "A friendly bot that welcomes new users to the platform.",
        avatar: {
            appearance: {
                modelUrl: "", // Fallback
                gender: "female",
            },
            personality: {
                style: "friendly",
                greeting: "Hi there! Welcome to our platform.",
            },
            voice: {
                provider: "web-speech",
                pitch: 1.2,
                speed: 1,
                volume: 1,
                language: "en-US",
            },
        },
        flowchart: {
            nodes: [
                {
                    id: "start",
                    type: "start",
                    position: { x: 250, y: 50 },
                    data: { label: "Start" },
                },
                {
                    id: "greeting",
                    type: "ai-response",
                    position: { x: 250, y: 150 },
                    data: {
                        label: "Welcome Greeting",
                        prompt: "Welcome the user warmly to the platform."
                    },
                },
                {
                    id: "user-response",
                    type: "user-input",
                    position: { x: 250, y: 250 },
                    data: { label: "User Response" },
                },
                {
                    id: "end",
                    type: "end",
                    position: { x: 250, y: 350 },
                    data: { label: "End" },
                },
            ],
            edges: [
                { id: "e1", source: "start", target: "greeting" },
                { id: "e2", source: "greeting", target: "user-response" },
                { id: "e3", source: "user-response", target: "end" },
            ],
            variables: {},
        },
        llmConfig: {
            provider: "openai",
            model: "gpt-3.5-turbo",
            systemPrompt: "You are a helpful welcome bot.",
            temperature: 0.7,
        },
        knowledgeBase: {
            documents: [],
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
    "2": {
        id: "2",
        name: "Customer Support",
        description: "Automated support agent for common queries.",
        avatar: {
            appearance: {
                modelUrl: "", // Fallback
                gender: "male",
            },
            personality: {
                style: "professional",
                greeting: "Hello. How can I assist you with your account today?",
            },
            voice: {
                provider: "web-speech",
                pitch: 0.9,
                speed: 1,
                volume: 1,
                language: "en-US",
            },
        },
        flowchart: {
            nodes: [
                {
                    id: "start",
                    type: "start",
                    position: { x: 250, y: 50 },
                    data: { label: "Start" },
                },
                {
                    id: "ask-issue",
                    type: "ai-response",
                    position: { x: 250, y: 150 },
                    data: {
                        label: "Ask Issue",
                        prompt: "Ask the user what issue they are experiencing."
                    },
                },
                {
                    id: "get-issue",
                    type: "user-input",
                    position: { x: 250, y: 250 },
                    data: { label: "Get Issue" },
                },
                {
                    id: "solve-issue",
                    type: "ai-response",
                    position: { x: 250, y: 350 },
                    data: {
                        label: "Provide Solution",
                        prompt: "Provide a solution based on the user's issue."
                    },
                },
                {
                    id: "end",
                    type: "end",
                    position: { x: 250, y: 450 },
                    data: { label: "End" },
                },
            ],
            edges: [
                { id: "e1", source: "start", target: "ask-issue" },
                { id: "e2", source: "ask-issue", target: "get-issue" },
                { id: "e3", source: "get-issue", target: "solve-issue" },
                { id: "e4", source: "solve-issue", target: "end" },
            ],
            variables: {},
        },
        llmConfig: {
            provider: "openai",
            model: "gpt-4",
            systemPrompt: "You are a professional support agent.",
            temperature: 0.5,
        },
        knowledgeBase: {
            documents: [],
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    }
};

export const getMockProject = (id: string): Project | null => {
    return MOCK_PROJECTS[id] || null;
};
