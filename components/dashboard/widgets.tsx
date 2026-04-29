"use client";
import { motion } from "framer-motion";
import { PHASE_COLORS, PHASE_LABELS } from "@/lib/utils";

// ── Safety Score ─────────────────────────────────────
export function SafetyScoreWidget({ score, contactCount }: { score: number; contactCount: number }) {
  const r = 34;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const color = score >= 80 ? "#22c55e" : score >= 60 ? "#f59e0b" : "#ef4444";
  const label = score >= 80 ? "Excellent" : score >= 60 ? "Good" : "Needs Attention";
  return (
    <div className="glass-card p-5 flex flex-col items-center gap-3 h-full">
      <div className="text-xs font-semibold text-white/50 uppercase tracking-widest">Safety Score</div>
      <div className="relative w-24 h-24">
        <svg viewBox="0 0 80 80" className="w-full h-full -rotate-90">
          <circle cx="40" cy="40" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="7" />
          <motion.circle cx="40" cy="40" r={r} fill="none" stroke={color} strokeWidth="7"
            strokeDasharray={circ} initial={{ strokeDashoffset: circ }}
            animate={{ strokeDashoffset: offset }} transition={{ duration: 1.2, ease: "easeOut" }}
            strokeLinecap="round" />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-syne font-black text-2xl" style={{ color }}>{score}</span>
          <span className="text-[10px] text-white/40">/ 100</span>
        </div>
      </div>
      <div className="text-xs font-semibold" style={{ color }}>{label}</div>
      <div className="grid grid-cols-2 gap-2 w-full text-center text-xs">
        <div className="py-2 rounded-lg bg-white/4 border border-white/8">
          <div className="font-bold text-white">{contactCount}/5</div>
          <div className="text-white/40">Contacts</div>
        </div>
        <div className="py-2 rounded-lg bg-white/4 border border-white/8">
          <div className="font-bold text-green-400">Active</div>
          <div className="text-white/40">Shield</div>
        </div>
      </div>
    </div>
  );
}

// ── Quick Actions ─────────────────────────────────────
export function QuickActions() {
  function fakeCall() {
    alert("📱 Incoming call from: Amma...\n\n(Press OK to dismiss)");
  }
  const actions = [
    { icon: "📞", label: "Call Support", bg: "rgba(244,114,182,0.12)", border: "rgba(244,114,182,0.25)", href: "tel:+911800123456" },
    { icon: "🗺️", label: "Track Me", bg: "rgba(124,58,237,0.12)", border: "rgba(124,58,237,0.25)", href: "/dashboard/tracking" },
    { icon: "🚗", label: "Book Ride", bg: "rgba(34,197,94,0.12)", border: "rgba(34,197,94,0.25)", href: "/dashboard/rides" },
    { icon: "📱", label: "Fake Call", bg: "rgba(245,158,11,0.12)", border: "rgba(245,158,11,0.25)", action: fakeCall },
  ];
  return (
    <div className="glass-card p-5 h-full">
      <div className="text-xs font-semibold text-white/50 uppercase tracking-widest mb-4">Quick Actions</div>
      <div className="grid grid-cols-2 gap-3">
        {actions.map((a) =>
          a.href ? (
            <a key={a.label} href={a.href} className="flex flex-col items-center gap-2 p-4 rounded-xl text-center hover:scale-105 transition-all" style={{ background: a.bg, border: `1px solid ${a.border}` }}>
              <span className="text-2xl">{a.icon}</span>
              <span className="text-xs font-semibold text-white">{a.label}</span>
            </a>
          ) : (
            <button key={a.label} onClick={a.action} className="flex flex-col items-center gap-2 p-4 rounded-xl text-center hover:scale-105 transition-all" style={{ background: a.bg, border: `1px solid ${a.border}` }}>
              <span className="text-2xl">{a.icon}</span>
              <span className="text-xs font-semibold text-white">{a.label}</span>
            </button>
          )
        )}
      </div>
    </div>
  );
}

// ── Emergency Contacts ────────────────────────────────
export function EmergencyContactsWidget({ contacts }: { contacts: any[] }) {
  const colors = ["from-purple-500 to-pink-500", "from-blue-500 to-purple-500", "from-green-500 to-blue-500", "from-amber-500 to-orange-500", "from-rose-500 to-pink-500"];
  return (
    <div className="glass-card p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="text-xs font-semibold text-white/50 uppercase tracking-widest">Emergency Contacts</div>
        <a href="/dashboard/profile" className="text-xs text-purple-400 hover:text-purple-300">+ Add</a>
      </div>
      {contacts.length === 0 ? (
        <div className="text-center py-6">
          <p className="text-white/30 text-sm">No contacts yet</p>
          <a href="/dashboard/profile" className="text-xs text-purple-400 mt-2 block">Add emergency contacts →</a>
        </div>
      ) : (
        <div className="space-y-3">
          {contacts.map((c, i) => (
            <div key={c.id} className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${colors[i % colors.length]} flex items-center justify-center text-xs font-bold text-white flex-shrink-0`}>
                {c.name[0]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-white truncate">{c.name}</div>
                <div className="text-xs text-white/40">{c.relationship}</div>
              </div>
              <span className="text-xs text-green-400">🟢</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Wellness ──────────────────────────────────────────
export function WellnessWidget() {
  const bars = [
    { label: "Sleep", value: 78, color: "#a855f7" },
    { label: "Nutrition", value: 65, color: "#ec4899" },
    { label: "Activity", value: 90, color: "#22c55e" },
    { label: "Mood", value: 85, color: "#f59e0b" },
  ];
  return (
    <div className="glass-card p-5">
      <div className="text-xs font-semibold text-white/50 uppercase tracking-widest mb-4">Wellness</div>
      <div className="space-y-3">
        {bars.map((b) => (
          <div key={b.label} className="flex items-center gap-3">
            <span className="text-xs text-white/50 w-16 flex-shrink-0">{b.label}</span>
            <div className="flex-1 h-1.5 rounded-full bg-white/8 overflow-hidden">
              <motion.div className="h-full rounded-full" style={{ backgroundColor: b.color }}
                initial={{ width: 0 }} animate={{ width: `${b.value}%` }} transition={{ duration: 1, delay: 0.2 }} />
            </div>
            <span className="text-xs font-semibold text-white w-8 text-right">{b.value}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Ride History ──────────────────────────────────────
export function RideHistoryWidget({ rides }: { rides: any[] }) {
  return (
    <div className="glass-card p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="text-xs font-semibold text-white/50 uppercase tracking-widest">Recent Rides</div>
        <a href="/dashboard/rides" className="text-xs text-purple-400 hover:text-purple-300">Book →</a>
      </div>
      {!rides?.length ? (
        <div className="text-center py-6">
          <p className="text-white/30 text-sm">No rides yet</p>
          <a href="/dashboard/rides" className="text-xs text-purple-400 mt-1 block">Book a safe ride →</a>
        </div>
      ) : (
        <div className="space-y-3">
          {rides.map((r) => (
            <div key={r.id} className="flex items-start gap-3 p-3 rounded-xl bg-white/3 border border-white/6">
              <span className="text-lg">🚗</span>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-white truncate">
                  {r.pickupAddress?.split(",")[0] ?? "Pickup"} → {r.dropAddress?.split(",")[0] ?? "Drop"}
                </p>
                <p className="text-[11px] text-white/40 mt-0.5">{r.status}</p>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full flex-shrink-0 ${r.status === "COMPLETED" ? "bg-green-500/15 text-green-400" : "bg-amber-500/15 text-amber-400"}`}>
                {r.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Orders ────────────────────────────────────────────
export function OrdersWidget({ orders }: { orders: any[] }) {
  return (
    <div className="glass-card p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="text-xs font-semibold text-white/50 uppercase tracking-widest">Orders</div>
        <a href="/dashboard/store" className="text-xs text-purple-400 hover:text-purple-300">Shop →</a>
      </div>
      {!orders?.length ? (
        <div className="text-center py-6">
          <p className="text-white/30 text-sm">No orders yet</p>
          <a href="/dashboard/store" className="text-xs text-purple-400 mt-1 block">Browse store →</a>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <div key={o.id} className="flex items-center gap-3 p-3 rounded-xl bg-white/3 border border-white/6">
              <span className="text-lg">🛍️</span>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-white truncate">
                  {o.items?.[0]?.product?.name ?? "Product"}
                  {o.items?.length > 1 ? ` +${o.items.length - 1} more` : ""}
                </p>
                <p className="text-[11px] text-white/40">₹{o.total}</p>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full flex-shrink-0 ${o.status === "DELIVERED" ? "bg-green-500/15 text-green-400" : o.status === "SHIPPED" ? "bg-blue-500/15 text-blue-400" : "bg-amber-500/15 text-amber-400"}`}>
                {o.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Notifications ─────────────────────────────────────
export function RecentNotifications({ notifications }: { notifications: any[] }) {
  const icons: Record<string, string> = { sos: "🚨", ride: "🚗", order: "🛍️", period: "🌸", system: "🔔" };
  return (
    <div className="glass-card p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="text-xs font-semibold text-white/50 uppercase tracking-widest">Notifications</div>
        {notifications.length > 0 && <span className="text-xs text-pink-400">{notifications.length} new</span>}
      </div>
      {!notifications?.length ? (
        <div className="text-center py-6">
          <p className="text-white/30 text-sm">All caught up! ✓</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div key={n.id} className="flex gap-3 p-3 rounded-xl bg-purple-500/5 border border-purple-500/10">
              <span>{icons[n.type] ?? "🔔"}</span>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-white">{n.title}</p>
                <p className="text-[11px] text-white/50 truncate">{n.message}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Period Widget ─────────────────────────────────────
export function PeriodWidget({ insights }: { insights: any }) {
  if (!insights) {
    return (
      <div className="glass-card p-5 flex flex-col items-center justify-center gap-3 min-h-[160px]">
        <span className="text-3xl">🌸</span>
        <p className="text-sm text-white/40 text-center">No period data yet</p>
        <a href="/dashboard/period" className="text-xs text-purple-400 hover:text-purple-300">Set up tracker →</a>
      </div>
    );
  }
  const { daysUntil, phase, nextPeriod } = insights;
  const phaseColor = PHASE_COLORS[phase as keyof typeof PHASE_COLORS] ?? "from-purple-500/20 to-pink-500/20";
  const phaseLabel = PHASE_LABELS[phase as keyof typeof PHASE_LABELS] ?? "Unknown Phase";
  return (
    <div className="glass-card p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="text-xs font-semibold text-white/50 uppercase tracking-widest">Period Tracker</div>
        <a href="/dashboard/period" className="text-xs text-purple-400">View →</a>
      </div>
      <div className={`p-3 rounded-xl bg-gradient-to-br ${phaseColor} border border-white/10 mb-3`}>
        <div className="text-xs font-semibold text-white mb-1">{phaseLabel}</div>
        <div className="text-2xl font-syne font-black text-white">{Math.max(0, daysUntil ?? 0)} days</div>
        <div className="text-xs text-white/60">until next period</div>
      </div>
      <div className="text-xs text-white/40">
        Next: {nextPeriod ? new Date(nextPeriod).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "—"}
      </div>
    </div>
  );
}
