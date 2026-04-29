// app/dashboard/period/page.tsx
"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { PHASE_COLORS, PHASE_LABELS } from "@/lib/utils";

const SYMPTOMS = ["cramps", "fatigue", "bloating", "headache", "mood-swings", "backache", "nausea", "spotting"];
const MOODS = ["😊 Happy", "😐 Neutral", "😢 Sad", "😤 Irritable", "😴 Tired", "💪 Energetic"];
const DAYS_OF_WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function PeriodPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showLogForm, setShowLogForm] = useState(false);
  const [form, setForm] = useState({ startDate: "", endDate: "", cycleLength: 28, symptoms: [] as string[], mood: "", flow: "medium" as "light" | "medium" | "heavy", notes: "" });

  useEffect(() => {
    fetch("/api/period").then((r) => r.json()).then((d) => { if (d.success) setData(d.data); }).finally(() => setLoading(false));
  }, []);

  function toggleSymptom(s: string) {
    setForm((f) => ({ ...f, symptoms: f.symptoms.includes(s) ? f.symptoms.filter((x) => x !== s) : [...f.symptoms, s] }));
  }

  async function logPeriod() {
    const res = await fetch("/api/period", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const d = await res.json();
    if (d.success) { setShowLogForm(false); window.location.reload(); }
  }

  // Build calendar for current month
  const today = new Date();
  const year = today.getFullYear(), month = today.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  function getDayType(day: number): string {
    if (!data?.calendarEvents) return "";
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const ev = data.calendarEvents.find((e: any) => e.date === dateStr);
    return ev?.type || "";
  }

  const ins = data?.insights;

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-cormorant text-3xl font-light text-white">Period <em className="gradient-text">Wellness Tracker</em></h1>
          <p className="text-white/50 text-sm mt-1">Track your cycle, understand your body, feel empowered.</p>
        </div>
        <button onClick={() => setShowLogForm(!showLogForm)} className="gradient-btn px-5 py-2.5 rounded-xl text-sm font-semibold">
          + Log Period
        </button>
      </div>

      {/* Insights Cards */}
      {ins && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Current Phase", value: PHASE_LABELS[ins.phase as keyof typeof PHASE_LABELS], icon: "🌙", color: PHASE_COLORS[ins.phase as keyof typeof PHASE_COLORS] },
            { label: "Days Until Next", value: `${Math.max(0, ins.daysUntil)} days`, icon: "📅", color: "from-purple-500/20 to-blue-500/20" },
            { label: "Cycle Length", value: `${ins.cycleLength} days`, icon: "🔄", color: "from-green-500/20 to-teal-500/20" },
            { label: "Ovulation", value: ins.ovulation ? new Date(ins.ovulation).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "—", icon: "✨", color: "from-amber-500/20 to-orange-500/20" },
          ].map((card) => (
            <motion.div key={card.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className={`glass-card p-4 bg-gradient-to-br ${card.color}`}>
              <div className="text-2xl mb-2">{card.icon}</div>
              <div className="font-syne font-bold text-white text-lg">{card.value}</div>
              <div className="text-xs text-white/50">{card.label}</div>
            </motion.div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Calendar */}
        <div className="glass-card p-6">
          <h3 className="font-syne font-semibold text-white mb-4">
            {today.toLocaleString("en-IN", { month: "long", year: "numeric" })}
          </h3>
          <div className="grid grid-cols-7 gap-1 mb-2">
            {DAYS_OF_WEEK.map((d) => (
              <div key={d} className="text-center text-[10px] font-semibold text-white/30 pb-1">{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: firstDay }).map((_, i) => <div key={`e${i}`} />)}
            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
              const type = getDayType(day);
              const isToday = day === today.getDate();
              return (
                <div key={day} className={`aspect-square flex items-center justify-center rounded-lg text-xs font-semibold cursor-pointer transition-all
                  ${isToday ? "ring-2 ring-pink-400" : ""}
                  ${type === "period" ? "bg-pink-500/40 text-white" : type === "ovulation" ? "bg-purple-500/40 text-white" : "bg-white/4 text-white/60 hover:bg-white/10"}`}>
                  {day}
                </div>
              );
            })}
          </div>
          <div className="flex gap-4 mt-4 flex-wrap">
            <div className="flex items-center gap-2 text-xs text-white/50"><div className="w-3 h-3 rounded bg-pink-500/60" /> Period</div>
            <div className="flex items-center gap-2 text-xs text-white/50"><div className="w-3 h-3 rounded bg-purple-500/60" /> Ovulation</div>
            <div className="flex items-center gap-2 text-xs text-white/50"><div className="w-3 h-3 rounded ring-2 ring-pink-400" /> Today</div>
          </div>
        </div>

        {/* Recent Logs */}
        <div className="glass-card p-6">
          <h3 className="font-syne font-semibold text-white mb-4">Recent Cycles</h3>
          {!data?.logs?.length ? (
            <div className="text-center py-8 text-white/30 text-sm">No logs yet. Start tracking!</div>
          ) : (
            <div className="space-y-3">
              {data.logs.map((log: any) => (
                <div key={log.id} className="p-3 rounded-xl bg-white/4 border border-white/8">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-semibold text-white">
                      {new Date(log.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                      {log.endDate && ` – ${new Date(log.endDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`}
                    </p>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${log.flow === "heavy" ? "bg-red-500/20 text-red-400" : log.flow === "medium" ? "bg-amber-500/20 text-amber-400" : "bg-green-500/20 text-green-400"}`}>
                      {log.flow || "—"}
                    </span>
                  </div>
                  {log.symptoms?.length > 0 && (
                    <div className="flex gap-1 flex-wrap">
                      {log.symptoms.slice(0, 4).map((s: string) => (
                        <span key={s} className="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-300 border border-purple-500/20">{s}</span>
                      ))}
                    </div>
                  )}
                  {log.mood && <p className="text-xs text-white/40 mt-1">{log.mood}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Log Form Modal */}
      {showLogForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-card p-6 w-full max-w-md max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-syne font-bold text-white">Log Period</h3>
              <button onClick={() => setShowLogForm(false)} className="text-white/40 hover:text-white">✕</button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-white/40 uppercase tracking-widest mb-1.5">Start Date</label>
                <input type="date" value={form.startDate} onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl bg-white/4 border border-white/10 text-white text-sm outline-none focus:border-purple-500/50" />
              </div>
              <div>
                <label className="block text-xs text-white/40 uppercase tracking-widest mb-1.5">End Date</label>
                <input type="date" value={form.endDate} onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl bg-white/4 border border-white/10 text-white text-sm outline-none focus:border-purple-500/50" />
              </div>
            </div>

            <div>
              <label className="block text-xs text-white/40 uppercase tracking-widest mb-2">Flow Intensity</label>
              <div className="flex gap-2">
                {(["light", "medium", "heavy"] as const).map((f) => (
                  <button key={f} onClick={() => setForm((p) => ({ ...p, flow: f }))} className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all capitalize ${form.flow === f ? "bg-pink-500/30 border border-pink-500/40 text-pink-300" : "bg-white/4 border border-white/10 text-white/50"}`}>{f}</button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs text-white/40 uppercase tracking-widest mb-2">Symptoms</label>
              <div className="flex flex-wrap gap-2">
                {SYMPTOMS.map((s) => (
                  <button key={s} onClick={() => toggleSymptom(s)} className={`px-3 py-1.5 rounded-full text-xs transition-all ${form.symptoms.includes(s) ? "bg-purple-500/30 border border-purple-500/40 text-purple-300" : "bg-white/4 border border-white/10 text-white/50"}`}>{s}</button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs text-white/40 uppercase tracking-widest mb-2">Mood</label>
              <div className="flex flex-wrap gap-2">
                {MOODS.map((m) => (
                  <button key={m} onClick={() => setForm((f) => ({ ...f, mood: m }))} className={`px-3 py-1.5 rounded-full text-xs transition-all ${form.mood === m ? "bg-amber-500/20 border border-amber-500/30 text-amber-300" : "bg-white/4 border border-white/10 text-white/50"}`}>{m}</button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs text-white/40 uppercase tracking-widest mb-1.5">Notes</label>
              <textarea value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} rows={2} placeholder="Any notes…" className="w-full px-3 py-2.5 rounded-xl bg-white/4 border border-white/10 text-white text-sm placeholder-white/20 outline-none focus:border-purple-500/50 resize-none" />
            </div>

            <button onClick={logPeriod} className="w-full gradient-btn py-3 rounded-xl font-semibold text-sm">Save Period Log →</button>
          </motion.div>
        </div>
      )}
    </div>
  );
}
