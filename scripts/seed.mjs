import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

try {
  const existing = await prisma.project.findUnique({
    where: { slug: "taranom-poost" },
    select: { id: true },
  });

  if (!existing) {
    await prisma.project.create({
      data: {
        slug: "taranom-poost",
        titleEn: "Taranom Poost",
        titleFa: "ترنم پوست",
        categoryEn: "Skincare E-commerce",
        categoryFa: "فروشگاه اینترنتی مراقبت پوست",
        descriptionEn:
          "A Persian, right-to-left skincare store with product discovery, detailed product pages, a complete shopping flow, and a dedicated store-management panel.",
        descriptionFa:
          "فروشگاه فارسی و راست‌چین محصولات مراقبت از پوست، با جست‌وجو و فیلتر محصولات، صفحه جزئیات، سبد خرید و پنل مدیریت اختصاصی.",
        tags: ["PHP", "MySQL", "E-commerce", "RTL"],
        cover: "/projects/taranom-poost/hero-slide-01.png",
        websiteUrl: "https://taranom-poost-preview-production.up.railway.app/",
        published: true,
        featured: true,
        sortOrder: 1,
      },
    });
    console.log("[Webnext] Initial Taranom Poost portfolio entry created.");
  } else {
    console.log("[Webnext] Initial portfolio entry already exists; keeping admin edits.");
  }
  await prisma.pricingConfig.upsert({
    where: { id: "default" },
    create: { id: "default" },
    update: {},
  });
  console.log("[Webnext] Pricing configuration is ready (disabled until rates are set).");
} finally {
  await prisma.$disconnect();
}
