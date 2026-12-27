"use client";

import { useState } from "react";

type OrderRow = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  projectType: string;
  budget: string | null;
  details: string;
  status: string;
  createdAt: string;
};

const statuses = [
  ["NEW", "جدید"],
  ["REVIEWING", "در حال بررسی"],
  ["PROPOSAL_SENT", "پیشنهاد ارسال شده"],
  ["IN_PROGRESS", "در حال اجرا"],
  ["COMPLETED", "تکمیل شده"],
  ["CLOSED", "بسته شده"],
];

export function OrderManager({ initialOrders, databaseReady }: { initialOrders: OrderRow[]; databaseReady: boolean }) {
  const [orders, setOrders] = useState(initialOrders);
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  async function updateStatus(id: string, status: string) {
    setBusyId(id);
    setNotice("");
    try {
      const response = await fetch(`/api/admin/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "به‌روزرسانی وضعیت انجام نشد.");
      setOrders((current) => current.map((order) => order.id === id ? { ...order, status } : order));
      setNotice("وضعیت سفارش به‌روزرسانی شد.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "خطای نامشخص.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="admin-panel-card">
      {!databaseReady ? <div className="admin-config-alert">برای ذخیره و مشاهده سفارش‌ها، ابتدا دیتابیس PostgreSQL را در Railway متصل کن.</div> : null}
      <div className="admin-card-heading">
        <div><span className="admin-eyebrow">INQUIRY INBOX</span><h2>درخواست‌های پروژه <small>{orders.length}</small></h2></div>
      </div>
      {notice ? <p className="admin-form-notice" role="status">{notice}</p> : null}
      {orders.length === 0 ? <p className="admin-empty">هنوز سفارشی ثبت نشده است. درخواست‌های فرم سایت پس از اتصال دیتابیس اینجا نمایش داده می‌شوند.</p> : (
        <div className="admin-order-list">
          {orders.map((order) => (
            <article className="admin-order-card" key={order.id}>
              <div className="admin-order-top">
                <div><strong>{order.name}</strong><span>{order.projectType}</span></div>
                <time dateTime={order.createdAt}>{new Date(order.createdAt).toLocaleString("fa-IR", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Tehran" })}</time>
              </div>
              <div className="admin-order-contact">
                <a href={`mailto:${order.email}`}>{order.email}</a>
                {order.phone ? <a href={`tel:${order.phone}`}>{order.phone}</a> : null}
                {order.budget ? <span>بودجه: {order.budget}</span> : null}
              </div>
              <details className="admin-order-details">
                <summary>مشاهده توضیحات پروژه</summary>
                <p>{order.details}</p>
              </details>
              <div className="admin-order-footer">
                <label><span>وضعیت سفارش</span>
                  <select value={order.status} disabled={!databaseReady || busyId === order.id} onChange={(e)=>updateStatus(order.id,e.target.value)}>
                    {statuses.map(([value,label])=><option value={value} key={value}>{label}</option>)}
                  </select>
                </label>
                {busyId===order.id ? <small>در حال ذخیره…</small> : null}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
