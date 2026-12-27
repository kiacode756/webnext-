import type { Metadata } from "next";
import Link from "next/link";
import { isAdminConfigReady, getAdminSession } from "@/lib/admin-auth";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) redirect("/admin");

  return (
    <main className="admin-login-page" dir="rtl">
      <div className="admin-login-decoration"><span>W</span><i>×</i><b>N</b></div>
      <section className="admin-login-card">
        <Link href="/" className="admin-brand">webnext<span>.</span><small>CONTROL ROOM</small></Link>
        <p className="admin-eyebrow">PRIVATE ACCESS / 01</p>
        <h1>ورود به پنل مدیریت</h1>
        <p className="admin-login-intro">برای مدیریت پروژه‌ها و درخواست‌های مشتریان وارد حساب مدیر شو.</p>
        <LoginForm configured={isAdminConfigReady()} />
        <Link className="admin-back-link" href="/">بازگشت به سایت اصلی ↗</Link>
      </section>
    </main>
  );
}
