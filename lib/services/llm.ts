
import OpenAI from "openai";
import Anthropic from "@anthropic-ai/sdk";
import { LLMConfig, ConversationMessage, KnowledgeBase } from "@/types/project";

export class LLMService {
  private openai: OpenAI | null = null;
  private anthropic: Anthropic | null = null;

  constructor() {
    if (process.env.OPENAI_API_KEY) {
      this.openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
      });
    }

    if (process.env.ANTHROPIC_API_KEY) {
      this.anthropic = new Anthropic({
        apiKey: process.env.ANTHROPIC_API_KEY,
      });
    }
  }

  async generateResponse(
    config: LLMConfig,
    messages: ConversationMessage[],
    personality?: string,
    knowledgeBase?: KnowledgeBase
  ): Promise<string> {
    const systemPrompt = this.buildSystemPrompt(config.systemPrompt, personality, knowledgeBase);

    // Mock mode when no API keys are available
    if (!this.openai && !this.anthropic) {
      return this.generateMockResponse(messages, systemPrompt);
    }

    if (config.provider === "openai") {
      return this.generateOpenAIResponse(config, messages, systemPrompt);
    } else if (config.provider === "anthropic") {
      return this.generateAnthropicResponse(config, messages, systemPrompt);
    }

    throw new Error(`Unsupported LLM provider: ${config.provider}`);
  }

  private generateMockResponse(
    messages: ConversationMessage[],
    systemPrompt: string
  ): string {
    // Simple mock responses for testing
    const lastMessage = messages[messages.length - 1];
    const messageCount = messages.filter(m => m.role === "user").length;

    if (messageCount === 0) {
      return "Hello! I'm your friendly avatar assistant. How can I help you today?";
    }

    const mockResponses = [
      "That's a great question! I'd be happy to help you with that.",
      "I understand what you're asking. Let me provide you with some information.",
      "Thank you for sharing that with me. Here's what I can tell you...",
      "I appreciate you reaching out. Based on what you've told me, I recommend...",
      "That's interesting! Let me help you explore that further.",
    ];

    // Return a mock response based on message count
    const responseIndex = messageCount % mockResponses.length;
    return mockResponses[responseIndex];
  }

  async *streamResponse(
    config: LLMConfig,
    messages: ConversationMessage[],
    personality?: string,
    knowledgeBase?: KnowledgeBase
  ): AsyncGenerator<string> {
    const systemPrompt = this.buildSystemPrompt(config.systemPrompt, personality, knowledgeBase);

    if (config.provider === "openai") {
      yield* this.streamOpenAIResponse(config, messages, systemPrompt);
    } else if (config.provider === "anthropic") {
      yield* this.streamAnthropicResponse(config, messages, systemPrompt);
    } else {
      throw new Error(`Unsupported LLM provider: ${config.provider}`);
    }
  }

  private buildSystemPrompt(basePrompt: string, personality?: string, knowledgeBase?: KnowledgeBase): string {
    let prompt = basePrompt;

    if (personality) {
      prompt += `\n\nPersonality: ${personality}`;
    }

    if (knowledgeBase && knowledgeBase.documents.length > 0) {
      const enabledDocs = knowledgeBase.documents.filter(doc => doc.enabled);
      if (enabledDocs.length > 0) {
        prompt += `\n\nKnowledge Base:\nUse the following information to answer user questions:\n\n`;
        enabledDocs.forEach(doc => {
          prompt += `--- ${doc.name} ---\n${doc.content}\n\n`;
        });
      }
    }

    return prompt;
  }

  private async generateOpenAIResponse(
    config: LLMConfig,
    messages: ConversationMessage[],
    systemPrompt: string
  ): Promise<string> {
    if (!this.openai) {
      throw new Error("OpenAI client not initialized");
    }

    const response = await this.openai.chat.completions.create({
      model: config.model,
      messages: [
        { role: "system", content: systemPrompt },
        ...messages.map((msg) => ({
          role: msg.role as "user" | "assistant" | "system",
          content: msg.content,
        })),
      ],
      temperature: config.temperature,
      max_tokens: config.maxTokens,
      top_p: config.topP,
      frequency_penalty: config.frequencyPenalty,
      presence_penalty: config.presencePenalty,
    });

    return response.choices[0]?.message?.content || "";
  }

  private async *streamOpenAIResponse(
    config: LLMConfig,
    messages: ConversationMessage[],
    systemPrompt: string
  ): AsyncGenerator<string> {
    if (!this.openai) {
      throw new Error("OpenAI client not initialized");
    }

    const stream = await this.openai.chat.completions.create({
      model: config.model,
      messages: [
        { role: "system", content: systemPrompt },
        ...messages.map((msg) => ({
          role: msg.role as "user" | "assistant" | "system",
          content: msg.content,
        })),
      ],
      temperature: config.temperature,
      max_tokens: config.maxTokens,
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        yield content;
      }
    }
  }

  private async generateAnthropicResponse(
    config: LLMConfig,
    messages: ConversationMessage[],
    systemPrompt: string
  ): Promise<string> {
    if (!this.anthropic) {
      throw new Error("Anthropic client not initialized");
    }

    const response = await this.anthropic.messages.create({
      model: config.model,
      system: systemPrompt,
      messages: messages.map((msg) => ({
        role: msg.role === "user" ? "user" : "assistant",
        content: msg.content,
      })),
      max_tokens: config.maxTokens || 1024,
      temperature: config.temperature,
    });

    return response.content[0]?.type === "text" ? response.content[0].text : "";
  }

  private async *streamAnthropicResponse(
    config: LLMConfig,
    messages: ConversationMessage[],
    systemPrompt: string
  ): AsyncGenerator<string> {
    if (!this.anthropic) {
      throw new Error("Anthropic client not initialized");
    }

    const stream = await this.anthropic.messages.stream({
      model: config.model,
      system: systemPrompt,
      messages: messages.map((msg) => ({
        role: msg.role === "user" ? "user" : "assistant",
        content: msg.content,
      })),
      max_tokens: config.maxTokens || 1024,
      temperature: config.temperature,
    });

    for await (const event of stream) {
      if (
        event.type === "content_block_delta" &&
        event.delta.type === "text_delta"
      ) {
        yield event.delta.text;
      }
    }
  }
}

export const llmService = new LLMService();
