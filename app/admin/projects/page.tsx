import type { Project } from "@prisma/client";
import { AdminShell } from "@/components/admin/admin-shell";
import { ProjectManager } from "@/components/admin/project-manager";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  const databaseReady = Boolean(process.env.DATABASE_URL);
  let projects: Project[] = [];

  if (databaseReady) {
    try {
      projects = await prisma.project.findMany({ orderBy: [{ sortOrder: "asc" }, { updatedAt: "desc" }] });
    } catch (error) {
      console.error("[Webnext] Could not load admin projects:", error);
    }
  }

  return (
    <AdminShell active="projects">
      <div className="admin-page-heading">
        <div><span className="admin-eyebrow">PORTFOLIO MANAGEMENT</span><h1>مدیریت نمونه‌کارها</h1><p>پروژه‌هایی که در سایت نمایش داده می‌شوند از این بخش مدیریت خواهند شد.</p></div>
      </div>
      <ProjectManager initialProjects={projects.map((project) => ({...project, createdAt: project.createdAt.toISOString()}))} databaseReady={databaseReady}/>
    </AdminShell>
  );
}
