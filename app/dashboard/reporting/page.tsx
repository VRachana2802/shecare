// app/dashboard/reporting/page.tsx
"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { formatDate } from "@/lib/utils";

const INCIDENT_TYPES = [
  { value: "HARASSMENT", label: "Harassment", icon: "😠", desc: "Verbal or written harassment" },
  { value: "ASSAULT", label: "Physical Assault", icon: "🚨", desc: "Physical attack or threat" },
  { value: "STALKING", label: "Stalking", icon: "👁️", desc: "Being followed or surveilled" },
  { value: "UNSAFE_AREA", label: "Unsafe Area", icon: "⚠️", desc: "Report a dangerous location" },
  { value: "OTHER", label: "Other", icon: "📋", desc: "Any other safety concern" },
];

export default function ReportingPage() {
  const [incidents, setIncidents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ type: "", description: "", address: "", isAnonymous: false });
  const [gettingLoc, setGettingLoc] = useState(false);
  const [locCoords, setLocCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/incidents/report")
      .then((r) => r.json())
      .then((d) => { if (d.success) setIncidents(d.data); })
      .finally(() => setLoading(false));
  }, []);

  async function getLocation() {
    setGettingLoc(true);
    try {
      const pos = await new Promise<GeolocationPosition>((res, rej) => navigator.geolocation.getCurrentPosition(res, rej));
      setLocCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
    } catch { /* denied */ } finally { setGettingLoc(false); }
  }

  async function submitReport() {
    if (!form.type || form.description.length < 20) return;
    setSubmitting(true);
    const res = await fetch("/api/incidents/report", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        latitude: locCoords?.lat,
        longitude: locCoords?.lng,
      }),
    });
    const d = await res.json();
    setSubmitting(false);
    if (d.success) { setShowForm(false); setSubmitted(true); window.location.reload(); }
  }

  const typeConfig: Record<string, string> = {
    HARASSMENT: "text-orange-400 bg-orange-500/10 border-orange-500/20",
    ASSAULT: "text-red-400 bg-red-500/10 border-red-500/20",
    STALKING: "text-purple-400 bg-purple-500/10 border-purple-500/20",
    UNSAFE_AREA: "text-amber-400 bg-amber-500/10 border-amber-500/20",
    OTHER: "text-gray-400 bg-gray-500/10 border-gray-500/20",
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-cormorant text-3xl font-light text-white">Incident <em className="gradient-text">Reporting</em></h1>
          <p className="text-white/50 text-sm mt-1">Report harassment or unsafe situations safely. Your identity is always protected.</p>
        </div>
        <button onClick={() => setShowForm(true)} className="gradient-btn px-5 py-2.5 rounded-xl text-sm font-semibold">
          + Report Incident
        </button>
      </div>

      {/* Safety badges */}
      <div className="glass-card p-4 flex gap-4 flex-wrap">
        {["🔒 Anonymous Option", "🛡️ Identity Protected", "🤖 AI Categorized", "📁 Evidence Upload"].map((b) => (
          <span key={b} className="text-xs text-white/50 flex items-center gap-1">{b}</span>
        ))}
      </div>

      {submitted && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-4 bg-green-500/8 border-green-500/20 flex items-center gap-3">
          <span className="text-xl">✅</span>
          <p className="text-green-400 text-sm font-semibold">Report submitted. Our team will review it shortly.</p>
        </motion.div>
      )}

      {/* My reports */}
      {loading ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="glass-card h-20 shimmer" />)}</div>
      ) : incidents.length === 0 && !showForm ? (
        <div className="glass-card p-12 text-center">
          <div className="text-4xl mb-3">🛡️</div>
          <p className="text-white/30 text-sm">No reports submitted yet.</p>
          <p className="text-white/20 text-xs mt-1">Your reports help keep the community safer.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {incidents.map((inc) => (
            <div key={inc.id} className="glass-card p-4 flex items-start gap-3">
              <span className="text-xl mt-0.5">{INCIDENT_TYPES.find((t) => t.value === inc.type)?.icon || "⚠️"}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold ${typeConfig[inc.type] || ""}`}>{inc.type}</span>
                  {inc.isAnonymous && <span className="text-[10px] px-2 py-0.5 rounded-full bg-gray-500/10 border-gray-500/20 text-gray-400">Anonymous</span>}
                  <span className="text-xs text-white/30">{formatDate(inc.createdAt, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
                </div>
                <p className="text-sm text-white/70 line-clamp-2">{inc.description}</p>
                {inc.address && <p className="text-xs text-white/40 mt-1">📍 {inc.address}</p>}
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full flex-shrink-0 ${inc.isReviewed ? "bg-green-500/15 text-green-400" : "bg-amber-500/15 text-amber-400"}`}>
                {inc.isReviewed ? "Reviewed" : "Pending"}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Report form modal */}
      <AnimatePresence>
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="glass-card p-6 w-full max-w-lg space-y-5 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between">
                <h3 className="font-syne font-bold text-white">Report an Incident</h3>
                <button onClick={() => setShowForm(false)} className="text-white/40 hover:text-white">✕</button>
              </div>

              {/* Type selection */}
              <div>
                <label className="block text-xs text-white/40 uppercase tracking-widest mb-2">Incident Type</label>
                <div className="grid grid-cols-1 gap-2">
                  {INCIDENT_TYPES.map((t) => (
                    <button key={t.value} onClick={() => setForm((f) => ({ ...f, type: t.value }))}
                      className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${form.type === t.value ? "bg-purple-500/20 border-purple-500/40" : "bg-white/4 border-white/10 hover:border-white/20"}`}>
                      <span className="text-xl">{t.icon}</span>
                      <div>
                        <p className="text-sm font-semibold text-white">{t.label}</p>
                        <p className="text-xs text-white/40">{t.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs text-white/40 uppercase tracking-widest mb-1.5">Description <span className="text-white/20">(min. 20 chars)</span></label>
                <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} rows={4}
                  placeholder="Describe what happened in detail. Include date, time, location, and any relevant information…"
                  className="w-full px-4 py-3 rounded-xl bg-white/4 border border-white/10 text-white text-sm placeholder-white/20 outline-none focus:border-purple-500/50 resize-none transition-all" />
                <p className="text-xs text-white/20 mt-1">{form.description.length} characters</p>
              </div>

              {/* Location */}
              <div>
                <label className="block text-xs text-white/40 uppercase tracking-widest mb-1.5">Location (optional)</label>
                <div className="flex gap-2">
                  <input value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} placeholder="Area or address where it occurred"
                    className="flex-1 px-4 py-2.5 rounded-xl bg-white/4 border border-white/10 text-white text-sm placeholder-white/20 outline-none focus:border-purple-500/50" />
                  <button onClick={getLocation} disabled={gettingLoc} className="px-3 py-2.5 rounded-xl glass-card text-xs text-white/50 hover:text-white transition-all flex-shrink-0">
                    {gettingLoc ? "…" : locCoords ? "✓ GPS" : "📍 GPS"}
                  </button>
                </div>
              </div>

              {/* Anonymous toggle */}
              <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl bg-white/4 border border-white/10">
                <input type="checkbox" checked={form.isAnonymous} onChange={(e) => setForm((f) => ({ ...f, isAnonymous: e.target.checked }))} className="accent-purple-500 w-4 h-4" />
                <div>
                  <p className="text-sm font-semibold text-white">Submit Anonymously</p>
                  <p className="text-xs text-white/40">Your name and contact will not be shown on this report</p>
                </div>
              </label>

              <div className="flex gap-3 pt-2">
                <button onClick={() => setShowForm(false)} className="flex-1 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white/60 hover:text-white transition-all">Cancel</button>
                <button onClick={submitReport} disabled={!form.type || form.description.length < 20 || submitting}
                  className="flex-1 gradient-btn py-3 rounded-xl font-semibold text-sm disabled:opacity-50">
                  {submitting ? "Submitting…" : "Submit Report →"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
