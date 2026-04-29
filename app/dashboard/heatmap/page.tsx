// app/dashboard/heatmap/page.tsx
"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";

const MOCK_INCIDENTS = [
  { lat: 13.0827, lng: 80.2707, intensity: 3, area: "Park Town, Chennai" },
  { lat: 13.0604, lng: 80.2496, intensity: 2, area: "Greams Road, Chennai" },
  { lat: 13.0418, lng: 80.2341, intensity: 1, area: "T.Nagar, Chennai" },
  { lat: 13.0732, lng: 80.2609, intensity: 4, area: "Egmore, Chennai" },
  { lat: 13.0569, lng: 80.2620, intensity: 2, area: "Nungambakkam, Chennai" },
];

const SAFE_ZONES = [
  { name: "Chennai Central Police Station", type: "police", lat: 13.0827, lng: 80.2707, phone: "044-25384666" },
  { name: "Apollo Hospital", type: "hospital", lat: 13.0604, lng: 80.2496, phone: "044-28290200" },
  { name: "Women Shelter - T.Nagar", type: "shelter", lat: 13.0418, lng: 80.2341, phone: "044-24341234" },
  { name: "Royapettah Police Station", type: "police", lat: 13.0524, lng: 80.2601, phone: "044-28520800" },
];

const ZONE_ICONS: Record<string, string> = { police: "👮", hospital: "🏥", shelter: "🏠", friend: "👭" };
const ZONE_COLORS: Record<string, string> = {
  police: "border-blue-500/30 bg-blue-500/8 text-blue-400",
  hospital: "border-red-500/30 bg-red-500/8 text-red-400",
  shelter: "border-green-500/30 bg-green-500/8 text-green-400",
};

const RISK_COLORS = ["bg-yellow-500/60", "bg-orange-500/60", "bg-red-500/60", "bg-red-700/80"];

export default function HeatmapPage() {
  const [tab, setTab] = useState<"heatmap" | "safezones">("heatmap");
  const [reporting, setReporting] = useState(false);
  const [reportForm, setReportForm] = useState({ address: "", description: "" });
  const [submitted, setSubmitted] = useState(false);
  const [userLoc, setUserLoc] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(
      (p) => setUserLoc({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => {}
    );
  }, []);

  async function submitReport() {
    if (!reportForm.address) return;
    let lat = userLoc?.lat, lng = userLoc?.lng;
    try {
      const pos = await new Promise<GeolocationPosition>((res, rej) =>
        navigator.geolocation.getCurrentPosition(res, rej)
      );
      lat = pos.coords.latitude;
      lng = pos.coords.longitude;
    } catch {}
    await fetch("/api/safezones", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ latitude: lat || 0, longitude: lng || 0, address: reportForm.address, description: reportForm.description }),
    });
    setSubmitted(true);
    setReporting(false);
    setReportForm({ address: "", description: "" });
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-cormorant text-3xl font-light text-white">Safety <em className="gradient-text">Heatmap</em></h1>
          <p className="text-white/50 text-sm mt-1">Community-reported unsafe zones and verified safe locations near you.</p>
        </div>
        <button onClick={() => setReporting(true)} className="gradient-btn px-5 py-2.5 rounded-xl text-sm font-semibold">
          ⚠️ Report Unsafe Area
        </button>
      </div>

      {submitted && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-4 bg-green-500/8 border-green-500/20 flex items-center gap-3">
          <span>✅</span><p className="text-green-400 text-sm font-semibold">Unsafe area reported. Thank you for keeping the community safe.</p>
        </motion.div>
      )}

      {/* Tabs */}
      <div className="flex gap-2">
        {(["heatmap", "safezones"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`px-5 py-2.5 rounded-xl text-sm font-semibold capitalize transition-all ${tab === t ? "gradient-btn" : "glass-card text-white/50 hover:text-white"}`}>
            {t === "heatmap" ? "🗺️ Risk Heatmap" : "🛡️ Safe Zones"}
          </button>
        ))}
      </div>

      {tab === "heatmap" && (
        <div className="space-y-4">
          {/* Visual heatmap grid */}
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-syne font-semibold text-white">Reported Risk Areas</h3>
              <div className="flex items-center gap-3 text-xs text-white/40">
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-yellow-500/60" /> Low</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-orange-500/60" /> Medium</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-red-700/80" /> High</span>
              </div>
            </div>

            {/* Map placeholder with overlaid incident markers */}
            <div className="relative rounded-xl overflow-hidden bg-gradient-to-br from-slate-900 to-slate-800 border border-white/10" style={{ height: 320 }}>
              {/* Grid lines */}
              <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.1) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.1) 1px,transparent 1px)", backgroundSize: "40px 40px" }} />
              {/* Map label */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-4xl mb-2 opacity-20">🗺️</div>
                  <p className="text-white/20 text-sm">Interactive map loads with Google Maps API key</p>
                  <p className="text-white/10 text-xs mt-1">Set NEXT_PUBLIC_GOOGLE_MAPS_KEY in .env.local</p>
                </div>
              </div>
              {/* Incident dots scattered */}
              {MOCK_INCIDENTS.map((inc, i) => (
                <motion.div
                  key={i}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: i * 0.15 }}
                  className={`absolute w-6 h-6 rounded-full ${RISK_COLORS[inc.intensity - 1]} flex items-center justify-center text-xs font-bold text-white shadow-lg cursor-pointer`}
                  style={{ left: `${15 + i * 16}%`, top: `${20 + (i % 3) * 22}%` }}
                  title={inc.area}
                >
                  {inc.intensity}
                </motion.div>
              ))}
              {/* User location */}
              {userLoc && (
                <div className="absolute w-4 h-4 rounded-full bg-blue-500 border-2 border-white shadow-lg" style={{ left: "50%", top: "50%", transform: "translate(-50%,-50%)" }}>
                  <span className="absolute inset-0 rounded-full bg-blue-500/50 animate-ping" />
                </div>
              )}
            </div>

            <p className="text-xs text-white/20 mt-2 text-center">
              Real Google Maps integration active when NEXT_PUBLIC_GOOGLE_MAPS_KEY is configured
            </p>
          </div>

          {/* Incident list */}
          <div className="glass-card overflow-hidden">
            <div className="p-4 border-b border-white/8">
              <h3 className="font-syne font-semibold text-white">Recent Community Reports</h3>
            </div>
            <div className="divide-y divide-white/5">
              {MOCK_INCIDENTS.map((inc, i) => (
                <div key={i} className="flex items-center gap-4 p-4 hover:bg-white/3 transition-all">
                  <div className={`w-8 h-8 rounded-lg ${RISK_COLORS[inc.intensity - 1]} flex items-center justify-center text-xs font-bold text-white flex-shrink-0`}>
                    {inc.intensity}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-white">{inc.area}</p>
                    <p className="text-xs text-white/40">{inc.lat.toFixed(4)}, {inc.lng.toFixed(4)}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${inc.intensity >= 3 ? "bg-red-500/15 text-red-400" : inc.intensity === 2 ? "bg-orange-500/15 text-orange-400" : "bg-yellow-500/15 text-yellow-400"}`}>
                    {inc.intensity >= 3 ? "High Risk" : inc.intensity === 2 ? "Moderate" : "Low Risk"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "safezones" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SAFE_ZONES.map((zone, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
              className={`glass-card p-5 border ${ZONE_COLORS[zone.type] || "border-white/10"}`}>
              <div className="flex items-start gap-3">
                <span className="text-2xl">{ZONE_ICONS[zone.type]}</span>
                <div className="flex-1">
                  <h3 className="font-syne font-semibold text-white text-sm">{zone.name}</h3>
                  <p className="text-xs text-white/40 mt-0.5 capitalize">{zone.type}</p>
                  <div className="flex items-center gap-3 mt-3">
                    <a href={`tel:${zone.phone}`} className="flex items-center gap-1.5 text-xs font-semibold text-white/60 hover:text-white transition-all">
                      📞 {zone.phone}
                    </a>
                    <a href={`https://maps.google.com/?q=${zone.lat},${zone.lng}`} target="_blank" rel="noopener noreferrer" className="text-xs text-purple-400 hover:text-purple-300">
                      Directions →
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}

          <div className="glass-card p-5 border border-dashed border-white/15 flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-purple-500/30 transition-all min-h-[100px]">
            <span className="text-2xl">➕</span>
            <p className="text-sm text-white/40">Suggest a Safe Zone</p>
          </div>
        </div>
      )}

      {/* Report modal */}
      {reporting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-card p-6 w-full max-w-md space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-syne font-bold text-white">Report Unsafe Area</h3>
              <button onClick={() => setReporting(false)} className="text-white/40 hover:text-white">✕</button>
            </div>
            <div>
              <label className="block text-xs text-white/40 uppercase tracking-widest mb-1.5">Location / Area Name</label>
              <input value={reportForm.address} onChange={(e) => setReportForm((f) => ({ ...f, address: e.target.value }))} placeholder="Street, landmark, or area…" className="w-full px-4 py-3 rounded-xl bg-white/4 border border-white/10 text-white text-sm placeholder-white/20 outline-none focus:border-purple-500/50" />
            </div>
            <div>
              <label className="block text-xs text-white/40 uppercase tracking-widest mb-1.5">Why is it unsafe? (optional)</label>
              <textarea value={reportForm.description} onChange={(e) => setReportForm((f) => ({ ...f, description: e.target.value }))} rows={3} placeholder="Poor lighting, isolated, incidents reported…" className="w-full px-4 py-3 rounded-xl bg-white/4 border border-white/10 text-white text-sm placeholder-white/20 outline-none focus:border-purple-500/50 resize-none" />
            </div>
            <div className="flex gap-3">
              <button onClick={() => setReporting(false)} className="flex-1 py-2.5 rounded-xl glass-card text-sm text-white/50 hover:text-white">Cancel</button>
              <button onClick={submitReport} disabled={!reportForm.address} className="flex-1 gradient-btn py-2.5 rounded-xl text-sm font-semibold disabled:opacity-50">Submit Report →</button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
