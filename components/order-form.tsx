"use client";

import { useState, type FormEvent } from "react";
import type { Locale } from "@/lib/site";

type OrderFormProps = {
  locale?: Locale;
};

export function OrderForm({ locale = "en" }: OrderFormProps) {
  const isPersian = locale === "fa";
  const [notice, setNotice] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim();

    if (!email) {
      setNotice(
        isPersian
          ? "فرم آماده است؛ برای فعال شدن ارسال سفارش، ایمیل مقصد باید در تنظیمات محیطی سایت ثبت شود."
          : "The form is ready. Set the contact email in the site environment variables to enable email handoff."
      );
      return;
    }

    const subject = String(data.get("projectType") || "New project inquiry");
    const body = [
      `Name: ${data.get("name")}`,
      `Email: ${data.get("email")}`,
      `Project type: ${data.get("projectType")}`,
      `Budget: ${data.get("budget") || "Not specified"}`,
      "",
      "Project details:",
      String(data.get("details") || ""),
    ].join("\n");

    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setNotice(
      isPersian
        ? "پیام در برنامه ایمیل شما آماده ارسال شد."
        : "Your email app has been opened with the project details."
    );
  }

  return (
    <form className="inquiry-form" onSubmit={handleSubmit}>
      <div className="form-grid">
        <label className="form-field">
          <span>{isPersian ? "نام شما" : "Your name"}</span>
          <input name="name" autoComplete="name" required placeholder={isPersian ? "نام و نام خانوادگی" : "Your full name"} />
        </label>
        <label className="form-field">
          <span>{isPersian ? "ایمیل" : "Email address"}</span>
          <input name="email" type="email" autoComplete="email" required placeholder="you@example.com" />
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
        <textarea name="details" rows={4} required placeholder={isPersian ? "ایده‌ات چیست و چه چیزی نیاز داری؟" : "A few details about your idea, goals, and what you need..."} />
      </label>
      <div className="form-submit-row">
        <button className="button button-lime" type="submit">
          {isPersian ? "ارسال درخواست" : "Send project inquiry"} <span aria-hidden="true">↗</span>
        </button>
        <span className="form-note">
          {isPersian ? "بدون تعهد؛ فقط شروع یک گفت‌وگو." : "No pressure. Just the start of a conversation."}
        </span>
      </div>
      {notice ? <p className="form-notice" role="status">{notice}</p> : null}
    </form>
  );
}
