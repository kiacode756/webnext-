import { createHash, randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { requireAdminApi } from "@/lib/admin-api";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_REQUEST_BYTES = 6 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

function hasValidImageSignature(type: string, bytes: Uint8Array) {
  if (type === "image/jpeg") {
    return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (type === "image/png") {
    return bytes.length >= 8 &&
      bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
      bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a;
  }
  if (type === "image/webp") {
    return bytes.length >= 12 &&
      String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
      String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  }
  return false;
}


const CLOUDINARY_FOLDER = "webnext/projects";

function cloudinaryConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) return null;
  return {
    cloudName,
    headers: {
      Authorization: `Basic ${Buffer.from(`${apiKey}:${apiSecret}`).toString("base64")}`,
    },
  };
}

function extractPublicId(value: string, cloudName: string) {
  try {
    const url = new URL(value);
    if (url.hostname !== "res.cloudinary.com") return null;
    const marker = `/${cloudName}/image/upload/`;
    const markerIndex = url.pathname.indexOf(marker);
    if (markerIndex < 0) return null;

    const segments = url.pathname.slice(markerIndex + marker.length).split("/").filter(Boolean);
    const versionIndex = segments.findIndex((segment) => segment.startsWith("v") && segment.length > 1 && Array.from(segment.slice(1)).every((char) => char >= "0" && char <= "9"));
    const publicPath = versionIndex >= 0
      ? segments.slice(versionIndex + 1)
      : segments.filter((segment) => !segment.includes(",") && !segment.startsWith("t_"));
    if (publicPath.length === 0) return null;

    const last = publicPath[publicPath.length - 1];
    const extensionIndex = last.lastIndexOf(".");
    publicPath[publicPath.length - 1] = extensionIndex > 0 ? last.slice(0, extensionIndex) : last;
    publicPath[publicPath.length - 1] = last;
    return decodeURIComponent(publicPath.join("/"));
  } catch {
    return null;
  }
}

async function cloudinaryJson(url: string, headers: HeadersInit) {
  const response = await fetch(url, { headers, cache: "no-store" });
  const data = await response.json().catch(() => null) as Record<string, any> | null;
  return { response, data };
}

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;
  const config = cloudinaryConfig();
  if (!config) return NextResponse.json({ error: "تنظیمات Cloudinary کامل نیست." }, { status: 503 });
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: "برای بررسی ایمن تصاویر، اتصال دیتابیس لازم است." }, { status: 503 });
  }

  try {
    const query = new URL(request.url).searchParams;
    const cursor = query.get("cursor");
    const params = new URLSearchParams({
      asset_folder: CLOUDINARY_FOLDER,
      max_results: "100",
      direction: "desc",
      fields: "public_id,asset_id,secure_url,format,created_at,bytes,width,height,asset_folder,display_name",
    });
    if (cursor) params.set("next_cursor", cursor);

    let listing = await cloudinaryJson(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(config.cloudName)}/resources/by_asset_folder?${params}`,
      config.headers
    );

    // Legacy fixed-folder environments expose the folder inside the public ID.
    if (listing.response.status === 404) {
      const legacyParams = new URLSearchParams({
        prefix: `${CLOUDINARY_FOLDER}/`,
        max_results: "100",
      });
      if (cursor) legacyParams.set("next_cursor", cursor);
      listing = await cloudinaryJson(
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(config.cloudName)}/resources/image/upload?${legacyParams}`,
        config.headers
      );
    }

    if (!listing.response.ok) {
      console.error("[Webnext] Cloudinary media listing failed:", listing.data?.error?.message ?? listing.response.status);
      return NextResponse.json({ error: "بارگذاری کتابخانه تصاویر از Cloudinary انجام نشد." }, { status: 502 });
    }

    const resources = Array.isArray(listing.data?.resources) ? listing.data.resources : [];
    const projects = await prisma.project.findMany({
      select: { slug: true, titleFa: true, cover: true },
    });

    const assets = resources
      .filter((asset: any) => typeof asset.asset_id === "string" && typeof asset.public_id === "string" && typeof asset.secure_url === "string")
      .map((asset: any) => {
        const references = projects
          .filter((project) => extractPublicId(project.cover, config.cloudName) === asset.public_id)
          .map((project) => ({ slug: project.slug, title: project.titleFa }));
        return {
          assetId: asset.asset_id,
          publicId: asset.public_id,
          secureUrl: asset.secure_url,
          format: typeof asset.format === "string" ? asset.format.toUpperCase() : "",
          bytes: typeof asset.bytes === "number" ? asset.bytes : 0,
          width: typeof asset.width === "number" ? asset.width : null,
          height: typeof asset.height === "number" ? asset.height : null,
          createdAt: typeof asset.created_at === "string" ? asset.created_at : null,
          isUsed: references.length > 0,
          usedBy: references,
        };
      });

    return NextResponse.json({
      assets,
      nextCursor: typeof listing.data?.next_cursor === "string" ? listing.data.next_cursor : null,
      totalCount: typeof listing.data?.total_count === "number" ? listing.data.total_count : null,
    });
  } catch (error) {
    console.error("[Webnext] Media library request failed:", error);
    return NextResponse.json({ error: "دریافت کتابخانه تصاویر با خطای غیرمنتظره روبه‌رو شد." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;
  const config = cloudinaryConfig();
  if (!config) return NextResponse.json({ error: "تنظیمات Cloudinary کامل نیست." }, { status: 503 });
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: "بدون دیتابیس نمی‌توان ایمن بودن حذف تصویر را بررسی کرد." }, { status: 503 });
  }

  const body = await request.json().catch(() => null);
  const assetId = typeof body?.assetId === "string" ? body.assetId : "";
  if (!/^[a-f0-9]{24,64}$/i.test(assetId)) {
    return NextResponse.json({ error: "شناسه تصویر معتبر نیست." }, { status: 400 });
  }

  try {
    const detail = await cloudinaryJson(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(config.cloudName)}/resources/${encodeURIComponent(assetId)}`,
      config.headers
    );
    if (!detail.response.ok || !detail.data) {
      return NextResponse.json({ error: "تصویر در Cloudinary پیدا نشد." }, { status: 404 });
    }

    const publicId = typeof detail.data.public_id === "string" ? detail.data.public_id : "";
    const assetFolder = typeof detail.data.asset_folder === "string" ? detail.data.asset_folder : "";
    const belongsToWebnext = assetFolder.toLowerCase() === CLOUDINARY_FOLDER.toLowerCase() ||
      publicId.toLowerCase().startsWith(`${CLOUDINARY_FOLDER.toLowerCase()}/`);
    if (!belongsToWebnext) {
      return NextResponse.json({ error: "این تصویر متعلق به کتابخانه رسانه Webnext نیست." }, { status: 403 });
    }

    const projects = await prisma.project.findMany({
      select: { slug: true, titleFa: true, cover: true },
    });
    const references = projects.filter(
      (project) => extractPublicId(project.cover, config.cloudName) === publicId
    );
    if (references.length > 0) {
      return NextResponse.json({
        error: "این تصویر هنوز در یک یا چند نمونه‌کار استفاده می‌شود و قابل حذف نیست.",
        usedBy: references.map((project) => ({ slug: project.slug, title: project.titleFa })),
      }, { status: 409 });
    }

    const deleteBody = new URLSearchParams();
    deleteBody.set("asset_ids[]", assetId);
    const deleted = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(config.cloudName)}/resources`,
      {
        method: "DELETE",
        headers: {
          ...config.headers,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: deleteBody.toString(),
        cache: "no-store",
      }
    );
    const deleteResult = await deleted.json().catch(() => null) as { deleted?: Record<string, string>; error?: { message?: string } } | null;
    if (!deleted.ok || deleteResult?.deleted?.[assetId] !== "deleted") {
      console.error("[Webnext] Cloudinary asset deletion failed:", deleteResult?.error?.message ?? deleted.status);
      return NextResponse.json({ error: "حذف تصویر از Cloudinary انجام نشد." }, { status: 502 });
    }

    return NextResponse.json({ ok: true, assetId });
  } catch (error) {
    console.error("[Webnext] Media deletion failed:", error);
    return NextResponse.json({ error: "حذف تصویر با خطای غیرمنتظره روبه‌رو شد." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    return NextResponse.json(
      { error: "آپلود تصویر هنوز فعال نشده است. متغیرهای Cloudinary را در Railway تنظیم کن." },
      { status: 503 }
    );
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > MAX_REQUEST_BYTES) {
    return NextResponse.json({ error: "حجم درخواست بیش از حد مجاز است. حداکثر حجم تصویر ۵ مگابایت است." }, { status: 413 });
  }

  const formData = await request.formData().catch(() => null);
  const file = formData?.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "لطفاً یک فایل تصویری انتخاب کن." }, { status: 400 });
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json({ error: "فقط فایل‌های JPG، PNG و WebP مجاز هستند." }, { status: 415 });
  }
  if (file.size === 0 || file.size > MAX_IMAGE_BYTES) {
    return NextResponse.json({ error: "حجم تصویر باید بیشتر از صفر و حداکثر ۵ مگابایت باشد." }, { status: 413 });
  }

  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!hasValidImageSignature(file.type, bytes)) {
      return NextResponse.json({ error: "محتوای فایل با فرمت تصویری اعلام‌شده مطابقت ندارد." }, { status: 415 });
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const folder = "webnext/projects";
    const publicId = `project-${randomUUID()}`;
    const signedParams = `folder=${folder}&public_id=${publicId}&timestamp=${timestamp}`;
    const signature = createHash("sha1").update(signedParams + apiSecret).digest("hex");

    const uploadData = new FormData();
    uploadData.set("file", file, file.name);
    uploadData.set("api_key", apiKey);
    uploadData.set("timestamp", String(timestamp));
    uploadData.set("folder", folder);
    uploadData.set("public_id", publicId);
    uploadData.set("signature", signature);

    const cloudinaryResponse = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
      { method: "POST", body: uploadData, cache: "no-store" }
    );
    const result = await cloudinaryResponse.json().catch(() => null) as
      | { secure_url?: unknown; public_id?: unknown; width?: unknown; height?: unknown; format?: unknown; bytes?: unknown; error?: { message?: string } }
      | null;

    if (!cloudinaryResponse.ok || typeof result?.secure_url !== "string" || !result.secure_url.startsWith("https://")) {
      console.error("[Webnext] Cloudinary image upload failed:", result?.error?.message ?? cloudinaryResponse.status);
      return NextResponse.json(
        { error: "ذخیره تصویر در فضای ابری انجام نشد. تنظیمات Cloudinary را بررسی کن و دوباره تلاش کن." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      secureUrl: result.secure_url,
      publicId: typeof result.public_id === "string" ? result.public_id : publicId,
      width: typeof result.width === "number" ? result.width : null,
      height: typeof result.height === "number" ? result.height : null,
      format: typeof result.format === "string" ? result.format : null,
      bytes: typeof result.bytes === "number" ? result.bytes : file.size,
    });
  } catch (error) {
    console.error("[Webnext] Image upload request failed:", error);
    return NextResponse.json({ error: "خطای غیرمنتظره هنگام آپلود تصویر رخ داد." }, { status: 500 });
  }
}
