"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type LoginFormProps = { configured: boolean };

export function LoginForm({ configured }: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    setBusy(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setNotice(result.error || "ورود انجام نشد. دوباره تلاش کن.");
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setNotice("ارتباط با سرور برقرار نشد. دوباره تلاش کن.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="admin-login-form" onSubmit={submit}>
      {!configured ? (
        <div className="admin-config-alert">
          ورود مدیر هنوز پیکربندی نشده است. ابتدا متغیرهای ADMIN_EMAIL، ADMIN_PASSWORD و SESSION_SECRET (حداقل ۳۲ کاراکتر) را در Railway ثبت کن.
        </div>
      ) : null}
      <label>
        <span>ایمیل مدیر</span>
        <input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required placeholder="you@example.com" />
      </label>
      <label>
        <span>رمز عبور</span>
        <input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required placeholder="رمز عبور مدیر" />
      </label>
      {notice ? <p className="admin-form-notice" role="alert">{notice}</p> : null}
      <button className="admin-primary-button" disabled={busy || !configured} type="submit">
        {busy ? "در حال بررسی…" : "ورود به پنل"} <span>↗</span>
      </button>
      <p className="admin-login-footnote">این بخش فقط برای مدیر سایت است. اطلاعات ورود را با کسی به اشتراک نگذار.</p>
    </form>
  );
}
