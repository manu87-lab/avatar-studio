import { NextRequest, NextResponse } from "next/server";
import { ProjectSchema } from "@/types/project";

// In-memory storage for demo purposes
// TODO: Replace with actual database
const projects: Map<string, any> = new Map();

// GET /api/projects - List all projects
export async function GET() {
  try {
    const allProjects = Array.from(projects.values());
    return NextResponse.json({ projects: allProjects });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch projects" },
      { status: 500 }
    );
  }
}

// POST /api/projects - Create a new project
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate project data
    const validatedProject = ProjectSchema.parse(body);
    
    // Store project
    projects.set(validatedProject.id, validatedProject);
    
    return NextResponse.json({ project: validatedProject }, { status: 201 });
  } catch (error) {
    console.error("Error creating project:", error);
    return NextResponse.json(
      { error: "Failed to create project" },
      { status: 400 }
    );
  }
}
