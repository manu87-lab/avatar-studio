import { z } from "zod";

// Avatar Configuration Schema
export const AvatarAppearanceSchema = z.object({
  modelUrl: z.string().url(),
  gender: z.enum(["male", "female", "neutral"]).optional(),
  skinTone: z.string().optional(),
  hairStyle: z.string().optional(),
  hairColor: z.string().optional(),
  outfit: z.string().optional(),
});

export const PersonalitySchema = z.object({
  style: z.enum(["formal", "casual", "friendly", "professional", "playful"]),
  traits: z.array(z.string()).optional(),
  greeting: z.string().optional(),
  farewell: z.string().optional(),
});

export const VoiceSettingsSchema = z.object({
  provider: z.enum(["web-speech", "elevenlabs"]),
  voiceId: z.string().optional(),
  pitch: z.number().min(0).max(2).default(1),
  speed: z.number().min(0.5).max(2).default(1),
  volume: z.number().min(0).max(1).default(1),
  language: z.string().default("en-US"),
});

export const AvatarConfigSchema = z.object({
  appearance: AvatarAppearanceSchema,
  personality: PersonalitySchema,
  voice: VoiceSettingsSchema,
});

// Flowchart Schema
export const NodeTypeSchema = z.enum([
  "start",
  "user-input",
  "ai-response",
  "rule-check",
  "action",
  "branch",
  "end",
]);

export const FlowNodeSchema = z.object({
  id: z.string(),
  type: NodeTypeSchema,
  position: z.object({
    x: z.number(),
    y: z.number(),
  }),
  data: z.object({
    label: z.string(),
    prompt: z.string().optional(),
    conditions: z.array(z.any()).optional(),
    action: z.string().optional(),
    variable: z.string().optional(),
    value: z.any().optional(),
  }),
});

export const FlowEdgeSchema = z.object({
  id: z.string(),
  source: z.string(),
  target: z.string(),
  label: z.string().optional(),
  type: z.string().optional(),
});

export const FlowchartSchema = z.object({
  nodes: z.array(FlowNodeSchema),
  edges: z.array(FlowEdgeSchema),
  variables: z.record(z.any()).optional(),
});

// LLM Configuration Schema
export const LLMProviderSchema = z.enum(["openai", "anthropic"]);

export const LLMConfigSchema = z.object({
  provider: LLMProviderSchema,
  model: z.string(),
  systemPrompt: z.string(),
  temperature: z.number().min(0).max(2).default(0.7),
  maxTokens: z.number().optional(),
  topP: z.number().min(0).max(1).optional(),
  frequencyPenalty: z.number().min(-2).max(2).optional(),
  presencePenalty: z.number().min(-2).max(2).optional(),
});

// Deployment Configuration Schema
export const DeploymentTypeSchema = z.enum(["embed", "standalone", "both"]);

export const DeploymentConfigSchema = z.object({
  type: DeploymentTypeSchema,
  embedCode: z.string().optional(),
  standaloneUrl: z.string().url().optional(),
  cdnUrl: z.string().url().optional(),
});

// A/B Testing Schema
export const VariantSchema = z.object({
  id: z.string(),
  name: z.string(),
  trafficPercentage: z.number().min(0).max(100),
  flowchart: FlowchartSchema,
  avatar: AvatarConfigSchema.optional(),
});

export const ABTestSchema = z.object({
  id: z.string(),
  name: z.string(),
  variants: z.array(VariantSchema),
  metrics: z.array(z.string()).optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
});

// Knowledge Base Schema
export const KnowledgeBaseSchema = z.object({
  documents: z.array(z.object({
    id: z.string(),
    name: z.string(),
    content: z.string(),
    type: z.enum(["text", "url"]),
    enabled: z.boolean().default(true),
  })).default([]),
});

export type KnowledgeBase = z.infer<typeof KnowledgeBaseSchema>;

// Main Project Schema
export const ProjectSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  avatar: AvatarConfigSchema,
  flowchart: FlowchartSchema,
  llmConfig: LLMConfigSchema,
  knowledgeBase: KnowledgeBaseSchema.optional(),
  deployment: DeploymentConfigSchema.optional(),
  abTest: ABTestSchema.optional(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  userId: z.string().optional(),
});

// TypeScript Types (inferred from Zod schemas)
export type AvatarAppearance = z.infer<typeof AvatarAppearanceSchema>;
export type Personality = z.infer<typeof PersonalitySchema>;
export type VoiceSettings = z.infer<typeof VoiceSettingsSchema>;
export type AvatarConfig = z.infer<typeof AvatarConfigSchema>;

export type NodeType = z.infer<typeof NodeTypeSchema>;
export type FlowNode = z.infer<typeof FlowNodeSchema>;
export type FlowEdge = z.infer<typeof FlowEdgeSchema>;
export type Flowchart = z.infer<typeof FlowchartSchema>;

export type LLMProvider = z.infer<typeof LLMProviderSchema>;
export type LLMConfig = z.infer<typeof LLMConfigSchema>;

export type DeploymentType = z.infer<typeof DeploymentTypeSchema>;
export type DeploymentConfig = z.infer<typeof DeploymentConfigSchema>;

export type Variant = z.infer<typeof VariantSchema>;
export type ABTest = z.infer<typeof ABTestSchema>;

export type Project = z.infer<typeof ProjectSchema>;

// Conversation Context (for runtime execution)
export interface ConversationMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: Date;
  nodeId?: string;
}

export interface ConversationContext {
  projectId: string;
  sessionId: string;
  messages: ConversationMessage[];
  variables: Record<string, any>;
  currentNodeId: string;
  isComplete: boolean;
}

// Analytics Event Schema
export const AnalyticsEventSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  variantId: z.string().optional(),
  eventType: z.enum([
    "session-start",
    "session-end",
    "message-sent",
    "message-received",
    "node-reached",
    "conversion",
    "error",
  ]),
  data: z.record(z.any()).optional(),
  timestamp: z.string().datetime(),
});

export type AnalyticsEvent = z.infer<typeof AnalyticsEventSchema>;
