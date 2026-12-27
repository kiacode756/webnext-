import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi, databaseUnavailable } from "@/lib/admin-api";
import { parseAdminProject } from "@/lib/admin-projects";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;
  if (!process.env.DATABASE_URL) return databaseUnavailable();

  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const data = parseAdminProject(body);
  if (!data) return NextResponse.json({ error: "Please check the project fields." }, { status: 400 });

  try {
    const project = await prisma.project.update({ where: { id }, data });
    return NextResponse.json({ project });
  } catch (error) {
    const code = (error as { code?: string })?.code;
    if (code === "P2025") return NextResponse.json({ error: "Project not found." }, { status: 404 });
    if (code === "P2002") return NextResponse.json({ error: "A project with this slug already exists." }, { status: 409 });
    console.error("[Webnext] Project update failed:", error);
    return NextResponse.json({ error: "Could not update project." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;
  if (!process.env.DATABASE_URL) return databaseUnavailable();

  const { id } = await context.params;
  try {
    await prisma.project.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    const code = (error as { code?: string })?.code;
    if (code === "P2025") return NextResponse.json({ error: "Project not found." }, { status: 404 });
    console.error("[Webnext] Project deletion failed:", error);
    return NextResponse.json({ error: "Could not delete project." }, { status: 500 });
  }
}
