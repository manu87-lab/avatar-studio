import { NextRequest, NextResponse } from "next/server";
import { readyPlayerMeService } from "@/lib/services/readyPlayerMe";

// GET /api/avatar/iframe-url - Get Ready Player Me iframe URL
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const bodyType = searchParams.get("bodyType") as "fullbody" | "halfbody" | undefined;
    const language = searchParams.get("language") || undefined;

    const iframeUrl = readyPlayerMeService.generateIframeUrl({
      bodyType,
      language,
    });

    return NextResponse.json({ iframeUrl });
  } catch (error) {
    console.error("Error generating iframe URL:", error);
    return NextResponse.json(
      { error: "Failed to generate iframe URL" },
      { status: 500 }
    );
  }
}

// POST /api/avatar/validate - Validate avatar URL
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { avatarUrl } = body;

    if (!avatarUrl) {
      return NextResponse.json(
        { error: "Avatar URL is required" },
        { status: 400 }
      );
    }

    const isValid = readyPlayerMeService.isValidAvatarUrl(avatarUrl);
    const avatarId = readyPlayerMeService.extractAvatarId(avatarUrl);

    return NextResponse.json({
      isValid,
      avatarId,
      modelUrl: avatarId ? readyPlayerMeService.getModelUrl(avatarId) : null,
      thumbnailUrl: avatarId
        ? readyPlayerMeService.getThumbnailUrl(avatarId)
        : null,
    });
  } catch (error) {
    console.error("Error validating avatar URL:", error);
    return NextResponse.json(
      { error: "Failed to validate avatar URL" },
      { status: 500 }
    );
  }
}
