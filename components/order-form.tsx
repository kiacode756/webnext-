"use client";

import { useState, type FormEvent } from "react";
import type { Locale } from "@/lib/site";

type OrderFormProps = { locale?: Locale };

export function OrderForm({ locale = "en" }: OrderFormProps) {
  const isPersian = locale === "fa";
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    setSubmitting(true);

    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      phone: String(data.get("phone") ?? ""),
      projectType: String(data.get("projectType") ?? ""),
      budget: String(data.get("budget") ?? ""),
      details: String(data.get("details") ?? ""),
      website: String(data.get("website") ?? ""),
    };

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        setNotice(result.error || (isPersian ? "ثبت درخواست انجام نشد. دوباره تلاش کن." : "We could not submit your request. Please try again."));
        return;
      }

      form.reset();
      setNotice(isPersian
        ? "درخواستت با موفقیت ثبت شد. بعد از بررسی با تو تماس می‌گیرم."
        : "Your request has been received. I will review it and get back to you.");
    } catch {
      setNotice(isPersian ? "ارتباط با سرور برقرار نشد. دوباره تلاش کن." : "Could not reach the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="inquiry-form" onSubmit={handleSubmit}>
      <label className="form-field inquiry-honeypot" aria-hidden="true">
        <span>Website</span>
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <div className="form-grid">
        <label className="form-field">
          <span>{isPersian ? "نام شما" : "Your name"}</span>
          <input name="name" autoComplete="name" required maxLength={120} placeholder={isPersian ? "نام و نام خانوادگی" : "Your full name"} />
        </label>
        <label className="form-field">
          <span>{isPersian ? "ایمیل" : "Email address"}</span>
          <input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com" />
        </label>
        <label className="form-field">
          <span>{isPersian ? "شماره تماس (اختیاری)" : "Phone (optional)"}</span>
          <input name="phone" type="tel" autoComplete="tel" maxLength={40} placeholder={isPersian ? "شماره تماس" : "Your phone number"} />
        </label>
        <label className="form-field">
          <span>{isPersian ? "نوع پروژه" : "Project type"}</span>
          <select name="projectType" defaultValue="" required>
            <option value="" disabled>{isPersian ? "انتخاب کنید" : "Select a service"}</option>
            <option value="Website design">{isPersian ? "طراحی وب‌سایت" : "Website design"}</option>
            <option value="Website development">{isPersian ? "توسعه وب‌سایت" : "Website development"}</option>
            <option value="E-commerce">{isPersian ? "فروشگاه اینترنتی" : "E-commerce"}</option>
            <option value="Web application">{isPersian ? "وب‌اپلیکیشن اختصاصی" : "Custom web application"}</option>
            <option value="Redesign">{isPersian ? "بازطراحی سایت" : "Website redesign"}</option>
            <option value="Other">{isPersian ? "سایر" : "Other"}</option>
          </select>
        </label>
        <label className="form-field">
          <span>{isPersian ? "بودجه تقریبی" : "Estimated budget"}</span>
          <select name="budget" defaultValue="">
            <option value="">{isPersian ? "فعلاً مشخص نیست" : "Not sure yet"}</option>
            <option value="Starter">{isPersian ? "اقتصادی" : "Starter"}</option>
            <option value="Growth">{isPersian ? "متوسط" : "Growth"}</option>
            <option value="Advanced">{isPersian ? "پیشرفته" : "Advanced"}</option>
          </select>
        </label>
      </div>
      <label className="form-field">
        <span>{isPersian ? "درباره پروژه توضیح بده" : "Tell me about your project"}</span>
        <textarea name="details" rows={4} minLength={10} maxLength={5000} required placeholder={isPersian ? "ایده‌ات چیست و چه چیزی نیاز داری؟" : "A few details about your idea, goals, and what you need..."} />
      </label>
      <div className="form-submit-row">
        <button className="button button-lime" type="submit" disabled={submitting}>
          {submitting
            ? (isPersian ? "در حال ارسال…" : "Submitting…")
            : (isPersian ? "ارسال درخواست" : "Send project inquiry")}
          <span aria-hidden="true">↗</span>
        </button>
        <span className="form-note">
          {isPersian ? "درخواست در پنل مدیریت ثبت می‌شود." : "Your inquiry is saved in the admin inbox."}
        </span>
      </div>
      {notice ? <p className="form-notice" role="status">{notice}</p> : null}
    </form>
  );
}
