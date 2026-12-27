import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { consumeRateLimit } from "@/lib/rate-limit";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: NextRequest) {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json(
      { error: "Project requests are not available yet. Please try again later or contact Webnext directly." },
      { status: 503 }
    );
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const limit = consumeRateLimit(`project-order:${ip}`, 5, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid form submission." }, { status: 400 });
  }

  // Honeypot field: bots often fill hidden inputs; silently accept without storing.
  if (typeof body.website === "string" && body.website.trim()) {
    return NextResponse.json({ ok: true });
  }

  const value = body as Record<string, unknown>;
  const name = typeof value.name === "string" ? value.name.trim() : "";
  const email = typeof value.email === "string" ? value.email.trim().toLowerCase() : "";
  const phone = typeof value.phone === "string" ? value.phone.trim() : "";
  const projectType = typeof value.projectType === "string" ? value.projectType.trim() : "";
  const budget = typeof value.budget === "string" ? value.budget.trim() : "";
  const details = typeof value.details === "string" ? value.details.trim() : "";

  if (
    name.length < 2 || name.length > 120 ||
    !emailPattern.test(email) || email.length > 254 ||
    phone.length > 40 ||
    projectType.length < 2 || projectType.length > 100 ||
    budget.length > 80 ||
    details.length < 10 || details.length > 5000
  ) {
    return NextResponse.json({ error: "Please complete the form with valid details." }, { status: 400 });
  }

  try {
    const order = await prisma.order.create({
      data: {
        name,
        email,
        phone: phone || null,
        projectType,
        budget: budget || null,
        details,
      },
      select: { id: true, createdAt: true },
    });
    return NextResponse.json({ ok: true, orderId: order.id }, { status: 201 });
  } catch (error) {
    console.error("[Webnext] Order submission failed:", error);
    return NextResponse.json({ error: "We could not save your request. Please try again later." }, { status: 500 });
  }
}
