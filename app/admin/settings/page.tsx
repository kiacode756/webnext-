import { AdminShell } from "@/components/admin/admin-shell";

export const dynamic = "force-dynamic";

export default function AdminSettingsPage() {
  const settings = [
    { name: "DATABASE_URL", description: "اتصال PostgreSQL برای نمونه‌کارها و سفارش‌ها", configured: Boolean(process.env.DATABASE_URL) },
    { name: "ADMIN_EMAIL", description: "ایمیل ورود مدیر", configured: Boolean(process.env.ADMIN_EMAIL) },
    { name: "ADMIN_PASSWORD", description: "رمز عبور مدیر در متغیر امن Railway", configured: Boolean(process.env.ADMIN_PASSWORD) },
    { name: "SESSION_SECRET", description: "کلید امضای نشست مدیر (حداقل ۳۲ کاراکتر)", configured: Boolean(process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 32) },
  ];

  return (
    <AdminShell active="settings">
      <div className="admin-page-heading">
        <div><span className="admin-eyebrow">CONFIGURATION</span><h1>تنظیمات سیستم</h1><p>وضعیت متغیرهای محیطی و اتصال سرویس‌ها؛ مقدار محرمانه هیچ‌کدام نمایش داده نمی‌شود.</p></div>
      </div>
      <section className="admin-panel-card">
        <div className="admin-card-heading"><div><span className="admin-eyebrow">RAILWAY ENVIRONMENT</span><h2>متغیرهای ضروری</h2></div></div>
        <div className="admin-settings-list">
          {settings.map((setting) => (
            <div className="admin-setting-row" key={setting.name}>
              <div><code dir="ltr">{setting.name}</code><span>{setting.description}</span></div>
              <b className={setting.configured ? "is-configured" : "is-missing"}>{setting.configured ? "تنظیم شده" : "تنظیم نشده"}</b>
            </div>
          ))}
        </div>
        <div className="admin-config-alert">
          برای اضافه کردن PostgreSQL در Railway، از پروژه Webnext یک سرویس PostgreSQL بساز. سپس در Variables سرویس وب، مقدار DATABASE_URL را به متغیر اتصال دیتابیس ارجاع بده. برای ورود مدیر نیز ADMIN_EMAIL، ADMIN_PASSWORD و SESSION_SECRET را فقط در Railway Variables ثبت کن، نه در GitHub.
        </div>
      </section>
    </AdminShell>
  );
}
