// app/dashboard/store/orders/page.tsx
"use client";
import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { formatDate } from "@/lib/utils";

const STATUS_CONFIG: Record<string, { color: string; icon: string }> = {
  PENDING: { color: "bg-amber-500/15 text-amber-400 border-amber-500/20", icon: "⏳" },
  CONFIRMED: { color: "bg-purple-500/15 text-purple-400 border-purple-500/20", icon: "✅" },
  SHIPPED: { color: "bg-blue-500/15 text-blue-400 border-blue-500/20", icon: "📦" },
  DELIVERED: { color: "bg-green-500/15 text-green-400 border-green-500/20", icon: "🎉" },
  CANCELLED: { color: "bg-red-500/15 text-red-400 border-red-500/20", icon: "✕" },
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const searchParams = useSearchParams();
  const success = searchParams.get("success");

  useEffect(() => {
    fetch("/api/orders/create")
      .then((r) => r.json())
      .then((d) => { if (d.success) setOrders(d.data); })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-cormorant text-3xl font-light text-white">My <em className="gradient-text">Orders</em></h1>
          <p className="text-white/50 text-sm mt-1">Track your hygiene care deliveries.</p>
        </div>
        <a href="/dashboard/store" className="glass-card px-4 py-2 text-sm text-white/60 hover:text-white transition-all">🛍️ Continue Shopping</a>
      </div>

      {success && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-4 bg-green-500/8 border-green-500/25 flex items-center gap-3">
          <span className="text-2xl">🎉</span>
          <div>
            <p className="font-semibold text-green-400 text-sm">Payment Successful!</p>
            <p className="text-xs text-white/50">Your order has been confirmed and will be delivered soon.</p>
          </div>
        </motion.div>
      )}

      {loading ? (
        <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="glass-card h-28 shimmer" />)}</div>
      ) : orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <div className="text-5xl">🛍️</div>
          <p className="text-white/30 text-sm">No orders yet</p>
          <a href="/dashboard/store" className="gradient-btn px-6 py-2.5 rounded-xl text-sm font-semibold">Browse Store →</a>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order, i) => {
            const sc = STATUS_CONFIG[order.status] || STATUS_CONFIG.PENDING;
            return (
              <motion.div key={order.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className="glass-card overflow-hidden">
                {/* Order header */}
                <div className="flex items-center justify-between px-5 py-4 border-b border-white/8">
                  <div className="flex items-center gap-3">
                    <span className="text-lg">{sc.icon}</span>
                    <div>
                      <p className="font-mono text-xs text-purple-300">#{order.id.slice(-8).toUpperCase()}</p>
                      <p className="text-xs text-white/40">{formatDate(order.createdAt, { day: "numeric", month: "short", year: "numeric" })}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-syne font-bold text-white">₹{order.total}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold ${sc.color}`}>{order.status}</span>
                  </div>
                </div>

                {/* Order items */}
                <div className="px-5 py-3 space-y-2">
                  {order.items.map((item: any) => (
                    <div key={item.id} className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-900/50 to-pink-900/30 flex items-center justify-center text-lg flex-shrink-0">🌸</div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{item.product?.name}</p>
                        <p className="text-xs text-white/40">Qty: {item.quantity} × ₹{item.price}</p>
                      </div>
                      <p className="text-sm text-white font-semibold">₹{item.price * item.quantity}</p>
                    </div>
                  ))}
                </div>

                {/* Delivery info */}
                <div className="px-5 py-3 bg-white/2 border-t border-white/5 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-white/40">Deliver to: {order.city}, {order.pincode}</p>
                    {order.payment && <p className="text-xs text-white/30 mt-0.5">Payment: {order.payment.gateway} · {order.payment.status}</p>}
                  </div>
                  {order.status === "DELIVERED" && (
                    <button className="text-xs text-purple-400 hover:text-purple-300">Leave Review →</button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
