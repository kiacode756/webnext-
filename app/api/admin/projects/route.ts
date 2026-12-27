import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi, databaseUnavailable } from "@/lib/admin-api";
import { parseAdminProject } from "@/lib/admin-projects";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;
  if (!process.env.DATABASE_URL) return databaseUnavailable();

  try {
    const projects = await prisma.project.findMany({
      orderBy: [{ sortOrder: "asc" }, { updatedAt: "desc" }],
    });
    return NextResponse.json({ projects });
  } catch (error) {
    console.error("[Webnext] Project list failed:", error);
    return NextResponse.json({ error: "Could not load projects." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;
  if (!process.env.DATABASE_URL) return databaseUnavailable();

  const body = await request.json().catch(() => null);
  const data = parseAdminProject(body);
  if (!data) return NextResponse.json({ error: "Please check the project fields." }, { status: 400 });

  try {
    const project = await prisma.project.create({ data });
    return NextResponse.json({ project }, { status: 201 });
  } catch (error) {
    const code = (error as { code?: string })?.code;
    if (code === "P2002") {
      return NextResponse.json({ error: "A project with this slug already exists." }, { status: 409 });
    }
    console.error("[Webnext] Project creation failed:", error);
    return NextResponse.json({ error: "Could not create project." }, { status: 500 });
  }
}
