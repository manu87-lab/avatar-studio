import { NextRequest, NextResponse } from "next/server";
import { llmService } from "@/lib/services/llm";
import { LLMConfigSchema } from "@/types/project";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { config, messages, personality, knowledgeBase } = body;

    // Validate LLM config
    const validatedConfig = LLMConfigSchema.parse(config);

    // Create a readable stream
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of llmService.streamResponse(
            validatedConfig,
            messages,
            personality,
            knowledgeBase
          )) {
            controller.enqueue(
              new TextEncoder().encode(`data: ${JSON.stringify({ chunk })}\n\n`)
            );
          }
          controller.close();
        } catch (error) {
          controller.error(error);
        }
      },
    });

    return new NextResponse(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    console.error("Error streaming LLM response:", error);
    return NextResponse.json(
      { error: "Failed to stream response" },
      { status: 500 }
    );
  }
}
