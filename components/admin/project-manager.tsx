"use client";

import { useMemo, useRef, useState, type FormEvent } from "react";
import { MediaLibrary } from "@/components/admin/media-library";

type ProjectRow = {
  id: string;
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

const emptyDraft = {
  slug: "",
  titleEn: "",
  titleFa: "",
  categoryEn: "",
  categoryFa: "",
  descriptionEn: "",
  descriptionFa: "",
  tagsText: "",
  cover: "/projects/example/cover.png",
  websiteUrl: "",
  published: false,
  featured: false,
  sortOrder: 0,
};

export function ProjectManager({ initialProjects, databaseReady }: { initialProjects: ProjectRow[]; databaseReady: boolean }) {
  const [projects, setProjects] = useState(initialProjects);
  const [draft, setDraft] = useState(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageNotice, setImageNotice] = useState("");
  const imageInputRef = useRef<HTMLInputElement>(null);
  const ordered = useMemo(() => [...projects].sort((a,b) => a.sortOrder-b.sortOrder), [projects]);

  function update<K extends keyof typeof emptyDraft>(key: K, value: (typeof emptyDraft)[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function editProject(project: ProjectRow) {
    setSelectedImage(null);
    setImageNotice("");
    if (imageInputRef.current) imageInputRef.current.value = "";
    setEditingId(project.id);
    setDraft({
      slug: project.slug,
      titleEn: project.titleEn,
      titleFa: project.titleFa,
      categoryEn: project.categoryEn,
      categoryFa: project.categoryFa,
      descriptionEn: project.descriptionEn,
      descriptionFa: project.descriptionFa,
      tagsText: project.tags.join(", "),
      cover: project.cover,
      websiteUrl: project.websiteUrl ?? "",
      published: project.published,
      featured: project.featured,
      sortOrder: project.sortOrder,
    });
    setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditingId(null);
    setDraft(emptyDraft);
    setNotice("");
    setSelectedImage(null);
    setImageNotice("");
    if (imageInputRef.current) imageInputRef.current.value = "";
  }

  async function uploadImage() {
    if (!selectedImage) return;
    setUploadingImage(true);
    setImageNotice("");

    try {
      const formData = new FormData();
      formData.set("file", selectedImage);
      const response = await fetch("/api/admin/uploads", {
        method: "POST",
        body: formData,
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.error || "آپلود تصویر انجام نشد.");
      }
      if (typeof result.secureUrl !== "string" || !result.secureUrl.startsWith("https://")) {
        throw new Error("آدرس تصویر دریافتی معتبر نیست.");
      }

      update("cover", result.secureUrl);
      setImageNotice("تصویر با موفقیت آپلود شد. با ذخیره فرم، به نمونه‌کار متصل می‌شود.");
      setSelectedImage(null);
      if (imageInputRef.current) imageInputRef.current.value = "";
    } catch (error) {
      setImageNotice(error instanceof Error ? error.message : "خطای نامشخص هنگام آپلود تصویر.");
    } finally {
      setUploadingImage(false);
    }
  }

  async function reload() {
    const response = await fetch("/api/admin/projects", { cache: "no-store" });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "بارگذاری پروژه‌ها ناموفق بود.");
    setProjects(data.projects);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    setBusy(true);
    const payload = {
      slug: draft.slug,
      titleEn: draft.titleEn,
      titleFa: draft.titleFa,
      categoryEn: draft.categoryEn,
      categoryFa: draft.categoryFa,
      descriptionEn: draft.descriptionEn,
      descriptionFa: draft.descriptionFa,
      tags: draft.tagsText.split(",").map((item) => item.trim()).filter(Boolean),
      cover: draft.cover,
      websiteUrl: draft.websiteUrl.trim() || null,
      published: draft.published,
      featured: draft.featured,
      sortOrder: Number(draft.sortOrder) || 0,
    };

    try {
      const response = await fetch(editingId ? `/api/admin/projects/${editingId}` : "/api/admin/projects", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "ذخیره پروژه انجام نشد.");
      await reload();
      setNotice(editingId ? "تغییرات پروژه ذخیره شد." : "پروژه جدید اضافه شد.");
      setEditingId(null);
      setDraft(emptyDraft);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "خطای نامشخص هنگام ذخیره.");
    } finally {
      setBusy(false);
    }
  }

  async function removeProject(project: ProjectRow) {
    if (!window.confirm(`پروژه «${project.titleFa}» حذف شود؟`)) return;
    setNotice("");
    try {
      const response = await fetch(`/api/admin/projects/${project.id}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "حذف پروژه انجام نشد.");
      await reload();
      if (editingId === project.id) resetForm();
      setNotice("پروژه حذف شد.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "خطای نامشخص هنگام حذف.");
    }
  }

  return (
    <div className="admin-project-manager">
      {!databaseReady ? (
        <div className="admin-config-alert">برای مدیریت و ذخیره نمونه‌کارها، ابتدا یک PostgreSQL در Railway بساز و متغیر DATABASE_URL را به سرویس Webnext متصل کن.</div>
      ) : null}

      <form className="admin-panel-card admin-project-form" onSubmit={save}>
        <div className="admin-card-heading">
          <div><span className="admin-eyebrow">PORTFOLIO / CONTENT</span><h2>{editingId ? "ویرایش نمونه‌کار" : "افزودن نمونه‌کار جدید"}</h2></div>
          {editingId ? <button className="admin-text-button" type="button" onClick={resetForm}>لغو ویرایش</button> : null}
        </div>
        <div className="admin-fields-grid">
          <label><span>عنوان فارسی</span><input value={draft.titleFa} onChange={(e)=>update("titleFa",e.target.value)} required maxLength={120}/></label>
          <label><span>عنوان انگلیسی</span><input value={draft.titleEn} onChange={(e)=>update("titleEn",e.target.value)} required maxLength={120}/></label>
          <label><span>شناسه URL (slug)</span><input value={draft.slug} onChange={(e)=>update("slug",e.target.value)} required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" dir="ltr" placeholder="project-name"/></label>
          <label><span>دسته‌بندی فارسی</span><input value={draft.categoryFa} onChange={(e)=>update("categoryFa",e.target.value)} required/></label>
          <label><span>دسته‌بندی انگلیسی</span><input value={draft.categoryEn} onChange={(e)=>update("categoryEn",e.target.value)} required/></label>
          <label><span>ترتیب نمایش</span><input type="number" value={draft.sortOrder} onChange={(e)=>update("sortOrder",Number(e.target.value))}/></label>
          <label className="admin-field-wide"><span>توضیحات فارسی</span><textarea value={draft.descriptionFa} onChange={(e)=>update("descriptionFa",e.target.value)} required rows={3}/></label>
          <label className="admin-field-wide"><span>توضیحات انگلیسی</span><textarea value={draft.descriptionEn} onChange={(e)=>update("descriptionEn",e.target.value)} required rows={3}/></label>
          <label className="admin-field-wide"><span>آدرس تصویر کاور (URL یا مسیر /public)</span><input value={draft.cover} onChange={(e)=>update("cover",e.target.value)} required dir="ltr" placeholder="https://..."/></label>
          <label className="admin-field-wide">
            <span>آپلود تصویر از دستگاه</span>
            <div className="admin-upload-controls">
              <input
                ref={imageInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) => {
                  setSelectedImage(event.target.files?.[0] ?? null);
                  setImageNotice("");
                }}
                aria-label="انتخاب تصویر نمونه‌کار"
              />
              <button
                className="admin-upload-button"
                type="button"
                disabled={!selectedImage || uploadingImage || !databaseReady}
                onClick={uploadImage}
              >
                {uploadingImage ? "در حال آپلود…" : "آپلود تصویر"}
              </button>
            </div>
            <small className="admin-upload-help">فرمت‌های مجاز: JPG، PNG و WebP · حداکثر حجم: ۵ مگابایت. تصویر در فضای ابری ذخیره می‌شود.</small>
            {imageNotice ? <small className="admin-upload-notice" role="status">{imageNotice}</small> : null}
          </label>
          <label className="admin-field-wide"><span>آدرس وب‌سایت پروژه (اختیاری)</span><input value={draft.websiteUrl} onChange={(e)=>update("websiteUrl",e.target.value)} dir="ltr" placeholder="https://example.com"/></label>
          <label className="admin-field-wide"><span>تکنولوژی‌ها (با کاما جدا کن)</span><input value={draft.tagsText} onChange={(e)=>update("tagsText",e.target.value)} dir="ltr" placeholder="Next.js, TypeScript, PostgreSQL"/></label>
        </div>
        {draft.cover && draft.cover !== emptyDraft.cover ? (
          <div className="admin-image-preview">
            <img src={draft.cover} alt="پیش‌نمایش تصویر نمونه‌کار" />
            <span>پیش‌نمایش تصویر کاور فعلی</span>
          </div>
        ) : null}
        <div className="admin-checkbox-row">
          <label><input type="checkbox" checked={draft.published} onChange={(e)=>update("published",e.target.checked)}/> انتشار در سایت</label>
          <label><input type="checkbox" checked={draft.featured} onChange={(e)=>update("featured",e.target.checked)}/> نمایش به‌عنوان پروژه ویژه</label>
        </div>
        {notice ? <p className="admin-form-notice" role="status">{notice}</p> : null}
        <button className="admin-primary-button" type="submit" disabled={busy || !databaseReady}>
          {busy ? "در حال ذخیره…" : editingId ? "ذخیره تغییرات" : "افزودن نمونه‌کار"} <span>↗</span>
        </button>
      </form>

      <MediaLibrary
        databaseReady={databaseReady}
        onSelect={(url) => {
          update("cover", url);
          setImageNotice("تصویر از کتابخانه انتخاب شد. برای اعمال آن، نمونه‌کار را ذخیره کن.");
        }}
      />

      <section className="admin-panel-card">
        <div className="admin-card-heading">
          <div><span className="admin-eyebrow">PROJECT LIBRARY</span><h2>نمونه‌کارهای ثبت‌شده <small>{projects.length}</small></h2></div>
        </div>
        {ordered.length === 0 ? <p className="admin-empty">هنوز نمونه‌کاری در دیتابیس ثبت نشده است.</p> : (
          <div className="admin-project-list">
            {ordered.map((project) => (
              <article className="admin-project-row" key={project.id}>
                <div className="admin-project-thumb"><img src={project.cover} alt="" /></div>
                <div className="admin-project-summary">
                  <strong>{project.titleFa}</strong>
                  <span>{project.titleEn} · {project.slug}</span>
                  <div className="admin-row-tags">
                    <i className={project.published ? "is-published" : ""}>{project.published ? "منتشرشده" : "پیش‌نویس"}</i>
                    {project.featured ? <i>ویژه</i> : null}
                  </div>
                </div>
                <div className="admin-row-actions">
                  <button type="button" onClick={()=>editProject(project)}>ویرایش</button>
                  <button type="button" className="danger" onClick={()=>removeProject(project)}>حذف</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
