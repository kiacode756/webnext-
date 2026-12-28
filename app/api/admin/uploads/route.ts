import { createHash, randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { requireAdminApi } from "@/lib/admin-api";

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
    uploadData.set("file", new Blob([bytes], { type: file.type }), file.name);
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
