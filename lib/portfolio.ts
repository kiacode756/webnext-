import { prisma } from "@/lib/prisma";

export type PortfolioProject = {
  id: string;
  slug: string;
  title: string;
  category: string;
  description: string;
  tags: string[];
  cover: string;
  websiteUrl: string | null;
  featured: boolean;
};

const fallbackProject: PortfolioProject = {
  id: "fallback-taranom-poost",
  slug: "taranom-poost",
  title: "Taranom Poost",
  category: "Skincare E-commerce",
  description:
    "A Persian, right-to-left skincare store with product discovery, detailed product pages, a complete shopping flow, and a dedicated store-management panel.",
  tags: ["PHP", "MySQL", "E-commerce", "RTL"],
  cover: "/projects/taranom-poost/hero-slide-01.png",
  websiteUrl: "https://taranom-poost-preview-production.up.railway.app/",
  featured: true,
};

export async function getPortfolioProjects(locale: "en" | "fa" = "en") {
  if (!process.env.DATABASE_URL) return [fallbackProject];

  try {
    const rows = await prisma.project.findMany({
      where: { published: true },
      orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
    });

    if (rows.length === 0) return [];

    return rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      title: locale === "fa" ? row.titleFa : row.titleEn,
      category: locale === "fa" ? row.categoryFa : row.categoryEn,
      description: locale === "fa" ? row.descriptionFa : row.descriptionEn,
      tags: row.tags,
      cover: row.cover,
      websiteUrl: row.websiteUrl,
      featured: row.featured,
    }));
  } catch (error) {
    console.error("[Webnext] Could not load portfolio projects:", error);
    return [fallbackProject];
  }
}

export async function getPortfolioProject(slug: string, locale: "en" | "fa" = "en") {
  if (!process.env.DATABASE_URL) {
    if (slug !== fallbackProject.slug) return null;
    return {
      ...fallbackProject,
      title: locale === "fa" ? "ترنم پوست" : fallbackProject.title,
      category: locale === "fa" ? "فروشگاه اینترنتی مراقبت پوست" : fallbackProject.category,
    };
  }

  try {
    const row = await prisma.project.findFirst({
      where: { slug, published: true },
    });
    if (!row) return null;

    return {
      id: row.id,
      slug: row.slug,
      title: locale === "fa" ? row.titleFa : row.titleEn,
      category: locale === "fa" ? row.categoryFa : row.categoryEn,
      description: locale === "fa" ? row.descriptionFa : row.descriptionEn,
      tags: row.tags,
      cover: row.cover,
      websiteUrl: row.websiteUrl,
      featured: row.featured,
    };
  } catch (error) {
    console.error("[Webnext] Could not load portfolio project:", error);
    return slug === fallbackProject.slug ? fallbackProject : null;
  }
}
