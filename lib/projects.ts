export type ProjectStatus = "in-progress" | "concept" | "live";

export type Project = {
  number: string;
  slug: string;
  title: string;
  category: string;
  description: string;
  tags: string[];
  status: ProjectStatus;
  cover: string;
  sourceUrl: string;
};

export const projects: Project[] = [
  {
    number: "01",
    slug: "taranom-poost",
    title: "Taranom Poost",
    category: "Skincare E-commerce",
    description:
      "A Persian, right-to-left skincare store with product discovery, detailed product pages, a complete shopping flow, and a dedicated store-management panel.",
    tags: ["PHP", "MySQL", "E-commerce", "RTL"],
    status: "in-progress",
    cover: "/projects/taranom-poost/hero-slide-01.png",
    sourceUrl: "https://github.com/kiacode756/taranom-poost-preview",
  },
];
