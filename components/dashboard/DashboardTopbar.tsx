// components/dashboard/DashboardTopbar.tsx
"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useNotifStore } from "@/lib/store";

interface Props {
  user: { name?: string | null; email?: string | null; image?: string | null; role: string };
}

export function DashboardTopbar({ user }: Props) {
  const unreadCount = useNotifStore((s) => s.unreadCount);
  const [showNotifs, setShowNotifs] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/notifications")
      .then((r) => r.json())
      .then((d) => {
        if (d.success) {
          setNotifications(d.data);
          useNotifStore.getState().setUnreadCount(d.unreadCount);
        }
      });
  }, []);

  async function markAllRead() {
    await fetch("/api/notifications", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ markAll: true }) });
    useNotifStore.getState().setUnreadCount(0);
    setNotifications((n) => n.map((item) => ({ ...item, isRead: true })));
  }

  const notifTypeIcon: Record<string, string> = {
    sos: "🚨", ride: "🚗", order: "🛍️", period: "🌸", system: "🔔",
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between px-6 py-4 bg-navy/80 backdrop-blur-xl border-b border-white/8">
      {/* Left */}
      <div className="lg:hidden">
        <span className="font-syne font-black text-xl gradient-text">SheCare</span>
      </div>
      <div className="hidden lg:block" />

      {/* Right */}
      <div className="flex items-center gap-3">
        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotifs(!showNotifs)}
            className="relative w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center hover:border-purple-500/40 transition-all"
          >
            🔔
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-pink-500 text-white text-[10px] font-bold flex items-center justify-center">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {showNotifs && (
            <div className="absolute right-0 top-12 w-80 glass-card border border-white/10 shadow-2xl overflow-hidden">
              <div className="flex items-center justify-between p-4 border-b border-white/8">
                <span className="font-syne font-semibold text-sm text-white">Notifications</span>
                <button onClick={markAllRead} className="text-xs text-purple-400 hover:text-purple-300">Mark all read</button>
              </div>
              <div className="max-h-72 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="text-center text-white/40 text-sm py-8">No notifications</p>
                ) : (
                  notifications.map((n) => (
                    <div key={n.id} className={`flex gap-3 p-3 border-b border-white/5 hover:bg-white/3 transition-all ${!n.isRead ? "bg-purple-500/5" : ""}`}>
                      <span className="text-lg">{notifTypeIcon[n.type] || "🔔"}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-white">{n.title}</p>
                        <p className="text-xs text-white/50 truncate">{n.message}</p>
                      </div>
                      {!n.isRead && <span className="w-2 h-2 rounded-full bg-purple-500 mt-1 flex-shrink-0" />}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User avatar */}
        <Link href="/dashboard/profile" className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10 hover:border-purple-500/40 transition-all">
          {user.image ? (
            <img src={user.image} alt="" className="w-6 h-6 rounded-full object-cover" />
          ) : (
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-xs font-bold text-white">
              {user.name?.[0] || "U"}
            </div>
          )}
          <span className="text-sm font-medium text-white hidden sm:block">{user.name?.split(" ")[0]}</span>
          {user.role === "ADMIN" && <span className="px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 text-[10px] font-bold">ADMIN</span>}
        </Link>
      </div>
    </header>
  );
}
