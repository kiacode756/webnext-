import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { getAdminSession } from "@/lib/admin-auth";
import { LogoutButton } from "@/components/admin/logout-button";

type AdminShellProps = {
  children: ReactNode;
  active: "dashboard" | "projects" | "orders" | "pricing" | "settings";
};

const items = [
  { id: "dashboard", href: "/admin", label: "نمای کلی", icon: "◫" },
  { id: "projects", href: "/admin/projects", label: "نمونه‌کارها", icon: "▣" },
  { id: "orders", href: "/admin/orders", label: "سفارش‌ها", icon: "↗" },
  { id: "pricing", href: "/admin/pricing", label: "تعرفه‌ها", icon: "◈" },
  { id: "settings", href: "/admin/settings", label: "تنظیمات", icon: "⚙" },
] as const;

export async function AdminShell({ children, active }: AdminShellProps) {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  return (
    <div className="admin-app" dir="rtl">
      <aside className="admin-sidebar">
        <Link href="/admin" className="admin-brand">webnext<span>.</span><small>CONTROL ROOM</small></Link>
        <div className="admin-workspace-label">مدیریت وب‌نکست</div>
        <nav className="admin-nav" aria-label="منوی مدیریت">
          {items.map((item) => (
            <Link href={item.href} key={item.id} className={active === item.id ? "active" : ""}>
              <span className="admin-nav-icon">{item.icon}</span>
              <span>{item.label}</span>
              {active === item.id ? <i /> : null}
            </Link>
          ))}
        </nav>
        <div className="admin-sidebar-bottom">
          <div className="admin-user">
            <span className="admin-avatar">{session.email.slice(0, 1).toUpperCase()}</span>
            <span><b>مدیر وب‌نکست</b><small>{session.email}</small></span>
          </div>
          <LogoutButton />
          <Link className="admin-view-site" href="/" target="_blank">مشاهده سایت اصلی ↗</Link>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div><span className="admin-topbar-kicker">WEBNEXT / ADMIN</span><strong>{items.find((item) => item.id === active)?.label}</strong></div>
          <Link className="admin-topbar-site" href="/" target="_blank">رفتن به سایت <span>↗</span></Link>
        </header>
        <main className="admin-content">{children}</main>
      </div>
    </div>
  );
}
