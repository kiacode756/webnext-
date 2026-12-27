export type ProjectStatus = "coming-soon" | "concept" | "live";

export type Project = {
  number: string;
  title: string;
  category: string;
  description: string;
  tags: string[];
  status: ProjectStatus;
  visual: "portfolio" | "commerce" | "product";
};

export const projects: Project[] = [
  {
    number: "01",
    title: "The next project starts here",
    category: "Selected work",
    description:
      "This space is ready for real client work, experiments, and digital products. New case studies will be added as projects are completed.",
    tags: ["Design", "Development", "Digital"],
    status: "coming-soon",
    visual: "portfolio",
  },
];
