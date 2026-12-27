export type AdminProjectInput = {
  slug: string;
  titleEn: string;
  titleFa: string;
  categoryEn: string;
  categoryFa: string;
  descriptionEn: string;
  descriptionFa: string;
  tags: string[];
  cover: string;
  websiteUrl: string | null;
  published: boolean;
  featured: boolean;
  sortOrder: number;
};

export function parseAdminProject(value: unknown): AdminProjectInput | null {
  if (!value || typeof value !== "object") return null;
  const data = value as Record<string, unknown>;

  const text = (key: string, max: number) => {
    const candidate = data[key];
    return typeof candidate === "string" && candidate.trim().length <= max
      ? candidate.trim()
      : null;
  };

  const slug = text("slug", 80);
  const titleEn = text("titleEn", 120);
  const titleFa = text("titleFa", 120);
  const categoryEn = text("categoryEn", 100);
  const categoryFa = text("categoryFa", 100);
  const descriptionEn = text("descriptionEn", 3000);
  const descriptionFa = text("descriptionFa", 3000);
  const cover = text("cover", 500);
  const websiteUrl = text("websiteUrl", 500);
  const tags = Array.isArray(data.tags)
    ? data.tags.filter((tag): tag is string => typeof tag === "string").map((tag) => tag.trim()).filter(Boolean).slice(0, 12)
    : [];

  if (
    !slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ||
    !titleEn || !titleFa || !categoryEn || !categoryFa ||
    !descriptionEn || !descriptionFa || !cover ||
    (data.websiteUrl !== null && data.websiteUrl !== undefined && websiteUrl === null)
  ) {
    return null;
  }

  if (websiteUrl && !/^https:\/\//i.test(websiteUrl)) return null;
  if (!/^\//.test(cover) && !/^https:\/\//i.test(cover)) return null;

  return {
    slug,
    titleEn,
    titleFa,
    categoryEn,
    categoryFa,
    descriptionEn,
    descriptionFa,
    tags,
    cover,
    websiteUrl: websiteUrl || null,
    published: data.published === true,
    featured: data.featured === true,
    sortOrder: Number.isInteger(data.sortOrder) ? Number(data.sortOrder) : 0,
  };
}
