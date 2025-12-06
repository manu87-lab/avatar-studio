import { NextRequest, NextResponse } from "next/server";
import { ProjectSchema } from "@/types/project";

// In-memory storage
const projects: Map<string, any> = new Map();

// GET /api/projects/[id] - Get a specific project
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const project = projects.get(id);

    if (!project) {
      return NextResponse.json(
        { error: "Project not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ project });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch project" },
      { status: 500 }
    );
  }
}

// PUT /api/projects/[id] - Update a project
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    if (!projects.has(id)) {
      return NextResponse.json(
        { error: "Project not found" },
        { status: 404 }
      );
    }

    const validatedProject = ProjectSchema.parse({
      ...body,
      id: id,
      updatedAt: new Date().toISOString(),
    });

    projects.set(id, validatedProject);

    return NextResponse.json({ project: validatedProject });
  } catch (error) {
    console.error("Error updating project:", error);
    return NextResponse.json(
      { error: "Failed to update project" },
      { status: 400 }
    );
  }
}

// DELETE /api/projects/[id] - Delete a project
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!projects.has(id)) {
      return NextResponse.json(
        { error: "Project not found" },
        { status: 404 }
      );
    }

    projects.delete(id);

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to delete project" },
      { status: 500 }
    );
  }
}
