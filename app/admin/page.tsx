import Link from "next/link";
import { AdminShell } from "@/components/admin/admin-shell";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  let projectCount = 0;
  let publishedCount = 0;
  let orderCount = 0;
  let newOrderCount = 0;
  let databaseReady = Boolean(process.env.DATABASE_URL);

  if (databaseReady) {
    try {
      [projectCount, publishedCount, orderCount, newOrderCount] = await Promise.all([
        prisma.project.count(),
        prisma.project.count({ where: { published: true } }),
        prisma.order.count(),
        prisma.order.count({ where: { status: "NEW" } }),
      ]);
    } catch (error) {
      console.error("[Webnext] Admin dashboard query failed:", error);
      databaseReady = false;
    }
  }

  return (
    <AdminShell active="dashboard">
      <div className="admin-page-heading">
        <div><span className="admin-eyebrow">YOUR DIGITAL WORKSPACE</span><h1>سلام، خوش اومدی.</h1><p>از اینجا می‌تونی محتوای سایت و درخواست‌های مشتریان رو مدیریت کنی.</p></div>
        <span className="admin-live-pill"><i/> پنل مدیریت وب‌نکست</span>
      </div>

      {!databaseReady ? (
        <div className="admin-config-alert">
          دیتابیس هنوز متصل نیست. برای فعال شدن ذخیره پروژه‌ها و سفارش‌ها، در Railway یک PostgreSQL اضافه کن و متغیر DATABASE_URL آن را به سرویس Webnext متصل کن.
          <Link href="/admin/settings">مشاهده راهنمای تنظیمات ↗</Link>
        </div>
      ) : null}

      <div className="admin-stat-grid">
        <article className="admin-stat-card"><span>کل نمونه‌کارها</span><strong>{projectCount}</strong><small>همه پروژه‌های ثبت‌شده</small><b>▣</b></article>
        <article className="admin-stat-card"><span>پروژه‌های منتشرشده</span><strong>{publishedCount}</strong><small>قابل مشاهده در سایت</small><b>↗</b></article>
        <article className="admin-stat-card"><span>کل درخواست‌ها</span><strong>{orderCount}</strong><small>فرم‌های ثبت سفارش</small><b>▤</b></article>
        <article className="admin-stat-card"><span>درخواست‌های جدید</span><strong>{newOrderCount}</strong><small>منتظر بررسی تو</small><b>✳</b></article>
      </div>

      <div className="admin-dashboard-grid">
        <section className="admin-panel-card">
          <span className="admin-eyebrow">QUICK ACTIONS</span><h2>دسترسی سریع</h2>
          <div className="admin-quick-links">
            <Link href="/admin/projects"><span>▣</span><div><b>مدیریت نمونه‌کارها</b><small>افزودن یا ویرایش پروژه‌ها</small></div><i>↗</i></Link>
            <Link href="/admin/orders"><span>↗</span><div><b>مشاهده سفارش‌ها</b><small>پیگیری درخواست‌های مشتریان</small></div><i>↗</i></Link>
            <Link href="/admin/pricing"><span>◈</span><div><b>مدیریت تعرفه‌ها</b><small>تغییر قیمت‌های ماشین‌حساب مشتریان</small></div><i>↗</i></Link>
            <Link href="/admin/settings"><span>⚙</span><div><b>تنظیمات و اتصال‌ها</b><small>بررسی وضعیت پیکربندی</small></div><i>↗</i></Link>
          </div>
        </section>
        <section className="admin-panel-card admin-status-card">
          <span className="admin-eyebrow">SYSTEM STATUS</span><h2>وضعیت سرویس‌ها</h2>
          <p><i className="is-online"/> وب‌سایت عمومی <b>فعال</b></p>
          <p><i className={databaseReady ? "is-online" : "is-offline"}/> دیتابیس PostgreSQL <b>{databaseReady ? "متصل" : "نیازمند تنظیم"}</b></p>
          <p><i className={process.env.ADMIN_EMAIL && process.env.SESSION_SECRET ? "is-online" : "is-offline"}/> دسترسی مدیر <b>{process.env.ADMIN_EMAIL && process.env.SESSION_SECRET ? "پیکربندی شده" : "نیازمند تنظیم"}</b></p>
        </section>
      </div>
    </AdminShell>
  );
}
