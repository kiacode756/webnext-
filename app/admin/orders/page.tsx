import type { Order } from "@prisma/client";
import { AdminShell } from "@/components/admin/admin-shell";
import { OrderManager } from "@/components/admin/order-manager";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const databaseReady = Boolean(process.env.DATABASE_URL);
  let orders: Order[] = [];

  if (databaseReady) {
    try {
      orders = await prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
    } catch (error) {
      console.error("[Webnext] Could not load admin orders:", error);
    }
  }

  return (
    <AdminShell active="orders">
      <div className="admin-page-heading">
        <div><span className="admin-eyebrow">CLIENT INQUIRIES</span><h1>درخواست‌های پروژه</h1><p>درخواست‌هایی که از فرم سایت ارسال می‌شوند در این بخش قابل پیگیری هستند.</p></div>
      </div>
      <OrderManager initialOrders={orders.map((order) => ({...order, createdAt: order.createdAt.toISOString()}))} databaseReady={databaseReady}/>
    </AdminShell>
  );
}
