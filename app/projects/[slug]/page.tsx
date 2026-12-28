import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getPortfolioProject } from "@/lib/portfolio";
import { optimizeCloudinaryImage } from "@/lib/cloudinary-url";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPortfolioProject(slug, "en");
  if (!project) return { title: "Project not found | Webnext" };
  return { title: `${project.title} — Webnext case study`, description: project.description };
}

export default async function PortfolioProjectPage({ params }: PageProps) {
  const { slug } = await params;
  const project = await getPortfolioProject(slug, "en");
  if (!project) notFound();

  return (
    <>
      <SiteHeader />
      <main className="generic-project-page">
        <section className="generic-project-hero">
          <div className="container">
            <p className="section-index">WEBNEXT / SELECTED WORK</p>
            <div className="generic-project-grid">
              <div>
                <span className="generic-project-category">{project.category}</span>
                <h1>{project.title}<span>.</span></h1>
                <p>{project.description}</p>
                <div className="work-project-tags">{project.tags.map((tag)=><span key={tag}>{tag}</span>)}</div>
                {project.websiteUrl ? <a className="button button-lime generic-project-button" href={project.websiteUrl} target="_blank" rel="noreferrer">Visit live website ↗</a> : null}
              </div>
              <img src={optimizeCloudinaryImage(project.cover, "f_auto,q_auto,w_1280,c_limit")} alt={project.title} />
            </div>
          </div>
        </section>
        <section className="generic-project-bottom">
          <div className="container"><a href="/#work">← Back to selected work</a><a href="/#contact">Have a similar project? Start a conversation ↗</a></div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
