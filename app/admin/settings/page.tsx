import { AdminShell } from "@/components/admin/admin-shell";

export const dynamic = "force-dynamic";

export default function AdminSettingsPage() {
  const settings = [
    { name: "DATABASE_URL", description: "اتصال PostgreSQL برای نمونه‌کارها و سفارش‌ها", configured: Boolean(process.env.DATABASE_URL) },
    { name: "ADMIN_EMAIL", description: "ایمیل ورود مدیر", configured: Boolean(process.env.ADMIN_EMAIL) },
    { name: "ADMIN_PASSWORD", description: "رمز عبور مدیر در متغیر امن Railway", configured: Boolean(process.env.ADMIN_PASSWORD) },
    { name: "SESSION_SECRET", description: "کلید امضای نشست مدیر (حداقل ۳۲ کاراکتر)", configured: Boolean(process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 32) },
    { name: "CLOUDINARY_CLOUD_NAME", description: "نام فضای ابری Cloudinary", configured: Boolean(process.env.CLOUDINARY_CLOUD_NAME) },
    { name: "CLOUDINARY_API_KEY", description: "کلید عمومی API حساب Cloudinary", configured: Boolean(process.env.CLOUDINARY_API_KEY) },
    { name: "CLOUDINARY_API_SECRET", description: "کلید محرمانه API حساب Cloudinary", configured: Boolean(process.env.CLOUDINARY_API_SECRET) },
    { name: "AI_API_KEY", description: "کلید محرمانه سرویس هوش مصنوعی", configured: Boolean(process.env.AI_API_KEY) },
    { name: "AI_MODEL", description: "شناسه مدل برای تحلیل نیاز مشتری", configured: Boolean(process.env.AI_MODEL) },
    { name: "AI_BASE_URL", description: "نشانی API سازگار با OpenAI (اختیاری)", configured: Boolean(process.env.AI_BASE_URL) || Boolean(process.env.AI_API_KEY) },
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
          برای راه‌اندازی ماشین‌حساب قیمت، از صفحه «تعرفه‌ها» مبلغ پایه انواع پروژه و هزینه امکانات را وارد و سپس آن را فعال کن. برای تحلیل توضیحات مشتری با هوش مصنوعی، AI_API_KEY و AI_MODEL را در Railway Variables قرار بده؛ AI_BASE_URL اختیاری است و در صورت خالی بودن از نشانی پیش‌فرض OpenAI استفاده می‌شود. کلیدها را فقط در Railway نگه دار و در GitHub منتشر نکن. اتصال PostgreSQL و متغیرهای ورود مدیر نیز باید فعال باشند.
        </div>
      </section>
    </AdminShell>
  );
}
