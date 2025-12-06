import { Project } from "@/types/project";

/**
 * Sample project for testing and demonstration
 */
export const createSampleProject = (): Project => {
    const projectId = crypto.randomUUID();
    const now = new Date().toISOString();

    return {
        id: projectId,
        name: "Sample Avatar Project",
        description: "A simple customer service avatar for testing",
        avatar: {
            appearance: {
                modelUrl: "", // Empty for now - will use fallback avatar
            },
            personality: {
                style: "friendly",
                traits: ["helpful", "patient", "professional"],
                greeting: "Hello! How can I help you today?",
                farewell: "Thank you for chatting with me. Have a great day!",
            },
            voice: {
                provider: "web-speech",
                pitch: 1,
                speed: 1,
                volume: 1,
                language: "en-US",
            },
        },
        flowchart: {
            nodes: [
                {
                    id: "start-1",
                    type: "start",
                    position: { x: 100, y: 100 },
                    data: {
                        label: "Start",
                    },
                },
                {
                    id: "ai-greeting-1",
                    type: "ai-response",
                    position: { x: 100, y: 200 },
                    data: {
                        label: "Greeting",
                        prompt: "Greet the user warmly and ask how you can help them today.",
                    },
                },
                {
                    id: "user-input-1",
                    type: "user-input",
                    position: { x: 100, y: 300 },
                    data: {
                        label: "User Question",
                    },
                },
                {
                    id: "ai-response-1",
                    type: "ai-response",
                    position: { x: 100, y: 400 },
                    data: {
                        label: "AI Response",
                        prompt: "Provide a helpful response to the user's question. Be friendly and informative.",
                    },
                },
                {
                    id: "user-input-2",
                    type: "user-input",
                    position: { x: 100, y: 500 },
                    data: {
                        label: "Follow-up",
                    },
                },
                {
                    id: "ai-response-2",
                    type: "ai-response",
                    position: { x: 100, y: 600 },
                    data: {
                        label: "Follow-up Response",
                        prompt: "Continue the conversation naturally. Ask if there's anything else you can help with.",
                    },
                },
                {
                    id: "end-1",
                    type: "end",
                    position: { x: 100, y: 700 },
                    data: {
                        label: "End",
                    },
                },
            ],
            edges: [
                {
                    id: "e1",
                    source: "start-1",
                    target: "ai-greeting-1",
                },
                {
                    id: "e2",
                    source: "ai-greeting-1",
                    target: "user-input-1",
                },
                {
                    id: "e3",
                    source: "user-input-1",
                    target: "ai-response-1",
                },
                {
                    id: "e4",
                    source: "ai-response-1",
                    target: "user-input-2",
                },
                {
                    id: "e5",
                    source: "user-input-2",
                    target: "ai-response-2",
                },
                {
                    id: "e6",
                    source: "ai-response-2",
                    target: "end-1",
                },
            ],
            variables: {},
        },
        llmConfig: {
            provider: "openai",
            model: "gpt-3.5-turbo",
            systemPrompt: "You are a helpful customer service assistant. Be friendly, professional, and concise in your responses.",
            temperature: 0.7,
            maxTokens: 150,
        },
        createdAt: now,
        updatedAt: now,
    };
};
