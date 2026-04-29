// components/dashboard/AdminDashboard.tsx
"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { formatDate } from "@/lib/utils";

interface Props {
  stats: { users: number; incidents: number; orders: number; drivers: number; sosAlerts: number; revenue: number };
  recentUsers: any[];
  recentIncidents: any[];
  recentOrders: any[];
}

export function AdminDashboard({ stats, recentUsers, recentIncidents, recentOrders }: Props) {
  const [tab, setTab] = useState<"overview" | "users" | "incidents" | "orders">("overview");
  const [actionLoading, setActionLoading] = useState("");

  async function adminAction(action: string, targetId: string, extra?: any) {
    setActionLoading(targetId);
    await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, targetId, data: extra }),
    });
    setActionLoading("");
    window.location.reload();
  }

  const statCards = [
    { label: "Total Users", value: stats.users.toLocaleString(), icon: "👩", color: "from-purple-500/20 to-violet-500/20", border: "border-purple-500/20" },
    { label: "Active SOS", value: stats.sosAlerts, icon: "🚨", color: "from-red-500/20 to-rose-500/20", border: "border-red-500/20" },
    { label: "Pending Reviews", value: stats.incidents, icon: "⚠️", color: "from-amber-500/20 to-orange-500/20", border: "border-amber-500/20" },
    { label: "Orders (30d)", value: stats.orders, icon: "🛍️", color: "from-green-500/20 to-teal-500/20", border: "border-green-500/20" },
    { label: "Unverified Drivers", value: stats.drivers, icon: "🚗", color: "from-blue-500/20 to-cyan-500/20", border: "border-blue-500/20" },
    { label: "Total Revenue", value: `₹${stats.revenue.toLocaleString()}`, icon: "💰", color: "from-pink-500/20 to-rose-500/20", border: "border-pink-500/20" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-cormorant text-3xl font-light text-white">Admin <em className="gradient-text">Control Panel</em></h1>
        <p className="text-white/50 text-sm mt-1">Manage users, incidents, orders, and platform health.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
            className={`glass-card p-5 bg-gradient-to-br ${s.color} border ${s.border}`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-2xl">{s.icon}</span>
              {s.label === "Active SOS" && stats.sosAlerts > 0 && <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />}
            </div>
            <div className="font-syne font-black text-2xl text-white">{s.value}</div>
            <div className="text-xs text-white/50 mt-1">{s.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 flex-wrap">
        {(["overview", "users", "incidents", "orders"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all capitalize ${tab === t ? "bg-purple-500 text-white" : "glass-card text-white/50 hover:text-white"}`}>
            {t}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-card p-5">
            <h3 className="font-syne font-semibold text-white mb-4">Recent Users</h3>
            <div className="space-y-2">
              {recentUsers.slice(0, 5).map((u) => (
                <div key={u.id} className="flex items-center gap-3 py-2 border-b border-white/5 last:border-0">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-xs font-bold text-white">{u.name?.[0] || "?"}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white truncate">{u.name || "—"}</p>
                    <p className="text-xs text-white/40 truncate">{u.email}</p>
                  </div>
                  <span className="text-xs text-white/30">{formatDate(u.createdAt)}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="glass-card p-5">
            <h3 className="font-syne font-semibold text-white mb-4">Recent Incidents</h3>
            <div className="space-y-2">
              {recentIncidents.slice(0, 5).map((inc) => (
                <div key={inc.id} className="flex items-start gap-3 py-2 border-b border-white/5 last:border-0">
                  <span className="text-lg">⚠️</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white">{inc.type}</p>
                    <p className="text-xs text-white/40 line-clamp-1">{inc.description}</p>
                  </div>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full ${inc.isReviewed ? "bg-green-500/15 text-green-400" : "bg-amber-500/15 text-amber-400"}`}>
                    {inc.isReviewed ? "Reviewed" : "Pending"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "users" && (
        <div className="glass-card overflow-hidden">
          <div className="p-4 border-b border-white/8">
            <h3 className="font-syne font-semibold text-white">All Users</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-white/3">
                <tr className="text-left text-xs text-white/40 uppercase tracking-widest">
                  {["Name", "Email", "Joined", "Status", "Actions"].map((h) => (
                    <th key={h} className="px-4 py-3 font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {recentUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-white/3 transition-all">
                    <td className="px-4 py-3 font-medium text-white">{u.name || "—"}</td>
                    <td className="px-4 py-3 text-white/60">{u.email}</td>
                    <td className="px-4 py-3 text-white/40 text-xs">{formatDate(u.createdAt)}</td>
                    <td className="px-4 py-3">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${u.isBanned ? "bg-red-500/20 text-red-400" : "bg-green-500/20 text-green-400"}`}>
                        {u.isBanned ? "Banned" : "Active"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => adminAction(u.isBanned ? "unban-user" : "ban-user", u.id)}
                        disabled={actionLoading === u.id}
                        className={`text-xs px-3 py-1.5 rounded-lg font-semibold transition-all ${u.isBanned ? "bg-green-500/15 text-green-400 hover:bg-green-500/25" : "bg-red-500/15 text-red-400 hover:bg-red-500/25"}`}
                      >
                        {actionLoading === u.id ? "…" : u.isBanned ? "Unban" : "Ban"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "incidents" && (
        <div className="glass-card overflow-hidden">
          <div className="p-4 border-b border-white/8">
            <h3 className="font-syne font-semibold text-white">Incident Reports</h3>
          </div>
          <div className="divide-y divide-white/5">
            {recentIncidents.map((inc) => (
              <div key={inc.id} className="p-4 flex items-start gap-4 hover:bg-white/3 transition-all">
                <span className="text-2xl mt-0.5">⚠️</span>
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="font-semibold text-sm text-white">{inc.type}</span>
                    <span className="text-xs text-white/40">{inc.user?.name || "Anonymous"}</span>
                    <span className="text-xs text-white/30">{formatDate(inc.createdAt)}</span>
                  </div>
                  <p className="text-sm text-white/60 line-clamp-2">{inc.description}</p>
                  {inc.address && <p className="text-xs text-white/40 mt-1">📍 {inc.address}</p>}
                </div>
                {!inc.isReviewed && (
                  <button
                    onClick={() => adminAction("review-incident", inc.id)}
                    className="flex-shrink-0 text-xs px-3 py-1.5 rounded-lg bg-purple-500/15 text-purple-400 hover:bg-purple-500/25 font-semibold transition-all"
                  >
                    Mark Reviewed
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "orders" && (
        <div className="glass-card overflow-hidden">
          <div className="p-4 border-b border-white/8">
            <h3 className="font-syne font-semibold text-white">Recent Orders</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-white/3">
                <tr className="text-left text-xs text-white/40 uppercase tracking-widest">
                  {["Order ID", "Customer", "Amount", "Status", "Date", "Action"].map((h) => (
                    <th key={h} className="px-4 py-3 font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {recentOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-white/3 transition-all">
                    <td className="px-4 py-3 text-purple-300 font-mono text-xs">#{o.id.slice(-8).toUpperCase()}</td>
                    <td className="px-4 py-3 text-white">{o.user?.name || "—"}</td>
                    <td className="px-4 py-3 text-white font-semibold">₹{o.total}</td>
                    <td className="px-4 py-3">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                        o.status === "DELIVERED" ? "bg-green-500/20 text-green-400" :
                        o.status === "SHIPPED" ? "bg-blue-500/20 text-blue-400" :
                        o.status === "CONFIRMED" ? "bg-purple-500/20 text-purple-400" :
                        "bg-amber-500/20 text-amber-400"
                      }`}>{o.status}</span>
                    </td>
                    <td className="px-4 py-3 text-white/40 text-xs">{formatDate(o.createdAt)}</td>
                    <td className="px-4 py-3">
                      <select
                        onChange={(e) => adminAction("update-order-status", o.id, { status: e.target.value })}
                        defaultValue={o.status}
                        className="text-xs px-2 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white outline-none"
                      >
                        {["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"].map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
