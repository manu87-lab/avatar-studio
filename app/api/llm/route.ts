import { NextRequest, NextResponse } from "next/server";
import { llmService } from "@/lib/services/llm";
import { LLMConfigSchema } from "@/types/project";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { config, messages, personality, knowledgeBase } = body;

    // Validate LLM config
    const validatedConfig = LLMConfigSchema.parse(config);

    // Generate response
    const response = await llmService.generateResponse(
      validatedConfig,
      messages,
      personality,
      knowledgeBase
    );

    return NextResponse.json({ response });
  } catch (error) {
    console.error("Error generating LLM response:", error);
    return NextResponse.json(
      { error: "Failed to generate response" },
      { status: 500 }
    );
  }
}
