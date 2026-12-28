"use client";

import { useState } from "react";

type MediaAsset = {
  assetId: string;
  publicId: string;
  secureUrl: string;
  format: string;
  bytes: number;
  width: number | null;
  height: number | null;
  createdAt: string | null;
  isUsed: boolean;
  usedBy: { slug: string; title: string }[];
};

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function previewUrl(url: string) {
  try {
    const parsed = new URL(url);
    if (parsed.hostname !== "res.cloudinary.com") return url;
    parsed.pathname = parsed.pathname.replace(
      "/image/upload/",
      "/image/upload/f_auto,q_auto,w_520,h_320,c_fill/"
    );
    return parsed.toString();
  } catch {
    return url;
  }
}

export function MediaLibrary({
  databaseReady,
  onSelect,
}: {
  databaseReady: boolean;
  onSelect: (url: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  async function loadAssets(cursor?: string, append = false) {
    setLoading(true);
    setNotice("");
    try {
      const query = cursor ? `?cursor=${encodeURIComponent(cursor)}` : "";
      const response = await fetch(`/api/admin/uploads${query}`, { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "بارگذاری تصاویر انجام نشد.");
      setAssets((current) => append ? [...current, ...(result.assets ?? [])] : (result.assets ?? []));
      setNextCursor(typeof result.nextCursor === "string" ? result.nextCursor : null);
      setLoaded(true);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "خطای نامشخص هنگام دریافت تصاویر.");
    } finally {
      setLoading(false);
    }
  }

  function toggleLibrary() {
    const next = !open;
    setOpen(next);
    if (next && !loaded && !loading) void loadAssets();
  }

  async function deleteAsset(asset: MediaAsset) {
    if (asset.isUsed) return;
    const confirmed = window.confirm("این تصویر برای همیشه از فضای Cloudinary حذف شود؟");
    if (!confirmed) return;

    setDeletingId(asset.assetId);
    setNotice("");
    try {
      const response = await fetch("/api/admin/uploads", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assetId: asset.assetId }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "حذف تصویر انجام نشد.");
      setAssets((current) => current.filter((item) => item.assetId !== asset.assetId));
      setNotice("تصویر از Cloudinary حذف شد.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "خطای نامشخص هنگام حذف تصویر.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className="admin-panel-card admin-media-library">
      <div className="admin-card-heading">
        <div>
          <span className="admin-eyebrow">CLOUDINARY / MEDIA</span>
          <h2>کتابخانه تصاویر</h2>
          <p className="admin-media-description">تصاویر قبلی را دوباره برای کاور نمونه‌کارها انتخاب کن.</p>
        </div>
        <button className="admin-text-button" type="button" onClick={toggleLibrary}>
          {open ? "بستن کتابخانه" : "باز کردن کتابخانه"} <span>{open ? "−" : "+"}</span>
        </button>
      </div>

      {open ? (
        <>
          {!databaseReady ? <div className="admin-config-alert">برای بررسی تصاویر استفاده‌شده و حذف امن، ابتدا دیتابیس را متصل کن.</div> : null}
          <div className="admin-media-toolbar">
            <span>{assets.length ? `${assets.length} تصویر بارگذاری‌شده` : "هنوز تصویری بارگذاری نشده است."}</span>
            <button type="button" className="admin-text-button" onClick={() => void loadAssets()} disabled={loading}>
              {loading ? "در حال بارگذاری…" : "بروزرسانی ↻"}
            </button>
          </div>

          {notice ? <p className="admin-form-notice" role="status">{notice}</p> : null}
          {loading && assets.length === 0 ? <p className="admin-empty">در حال دریافت تصاویر از Cloudinary…</p> : null}
          {!loading && loaded && assets.length === 0 && !notice ? <p className="admin-empty">در پوشه Webnext هنوز تصویری وجود ندارد. ابتدا یک تصویر از فرم بالا آپلود کن.</p> : null}

          {assets.length > 0 ? (
            <div className="admin-media-grid">
              {assets.map((asset) => (
                <article className="admin-media-card" key={asset.assetId}>
                  <div className="admin-media-image">
                    <img src={previewUrl(asset.secureUrl)} alt="" loading="lazy" />
                    <span>{asset.isUsed ? "در حال استفاده" : "استفاده‌نشده"}</span>
                  </div>
                  <div className="admin-media-meta">
                    <strong>{asset.format || "IMAGE"} · {formatBytes(asset.bytes)}</strong>
                    <small>{asset.width && asset.height ? `${asset.width} × ${asset.height}` : asset.publicId}</small>
                    {asset.isUsed ? <small className="admin-media-used">استفاده در: {asset.usedBy.map((item) => item.title).join("، ")}</small> : null}
                  </div>
                  <div className="admin-media-actions">
                    <button type="button" onClick={() => onSelect(asset.secureUrl)}>انتخاب تصویر</button>
                    <button
                      type="button"
                      className="danger"
                      disabled={asset.isUsed || deletingId === asset.assetId}
                      title={asset.isUsed ? "این تصویر در نمونه‌کار استفاده می‌شود." : "حذف از Cloudinary"}
                      onClick={() => void deleteAsset(asset)}
                    >
                      {deletingId === asset.assetId ? "در حال حذف…" : "حذف"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : null}

          {nextCursor ? (
            <div className="admin-media-load-more">
              <button type="button" className="admin-text-button" disabled={loading} onClick={() => void loadAssets(nextCursor, true)}>
                {loading ? "در حال دریافت…" : "نمایش تصاویر بیشتر"}
              </button>
            </div>
          ) : null}
        </>
      ) : null}
    </section>
  );
}
