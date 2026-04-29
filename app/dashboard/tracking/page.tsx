"use client";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

const inputStyle = {
  width: "100%",
  padding: "12px 16px",
  borderRadius: "12px",
  border: "1px solid rgba(255,255,255,0.12)",
  background: "rgba(255,255,255,0.06)",
  color: "#f8f4ff",
  fontSize: "14px",
  outline: "none",
  fontFamily: "inherit",
  WebkitTextFillColor: "#f8f4ff",
};

export default function TrackingPage() {
  const [step, setStep] = useState<"idle" | "active" | "completed">("idle");
  const [trip, setTrip] = useState<any>(null);
  const [positions, setPositions] = useState<{ lat: number; lng: number }[]>([]);
  const [form, setForm] = useState({ from: "", to: "", minutes: 30 });
  const [watching, setWatching] = useState<number | null>(null);
  const [error, setError] = useState("");

  async function startTrip() {
    if (!form.from || !form.to) { setError("Please fill both locations."); return; }
    setError("");
    try {
      const pos = await new Promise<GeolocationPosition>((res, rej) =>
        navigator.geolocation.getCurrentPosition(res, rej, { enableHighAccuracy: true })
      );
      const res = await fetch("/api/location/update", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          startLat: pos.coords.latitude,
          startLng: pos.coords.longitude,
          startAddress: form.from,
          endAddress: form.to,
          estimatedMinutes: form.minutes,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setTrip(data.data);
        setPositions([{ lat: pos.coords.latitude, lng: pos.coords.longitude }]);
        setStep("active");
        const id = navigator.geolocation.watchPosition(
          async (p) => {
            setPositions((prev) => [...prev, { lat: p.coords.latitude, lng: p.coords.longitude }]);
            await fetch("/api/location/update", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ latitude: p.coords.latitude, longitude: p.coords.longitude, tripId: data.data.id }),
            });
          },
          () => {},
          { enableHighAccuracy: true, maximumAge: 10000 }
        );
        setWatching(id);
      }
    } catch (e: any) {
      setError(e.message?.includes("denied") ? "Please allow location access in your browser." : "Could not get your location. Try again.");
    }
  }

  async function completeTrip() {
    if (watching !== null) navigator.geolocation.clearWatch(watching);
    if (trip) {
      await fetch("/api/location/update", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tripId: trip.id }),
      });
    }
    setStep("completed");
  }

  useEffect(() => () => { if (watching !== null) navigator.geolocation.clearWatch(watching); }, [watching]);

  const shareUrl = typeof window !== "undefined" && trip ? `${window.location.origin}/track/${trip.shareToken}` : "";

  const labelStyle = { display: "block" as const, fontSize: "11px", fontWeight: 600, color: "rgba(248,244,255,0.45)", textTransform: "uppercase" as const, letterSpacing: "1.5px", marginBottom: "6px" };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-cormorant text-3xl font-light text-white">Live <em className="gradient-text">Safe Tracking</em></h1>
        <p className="text-white/50 text-sm mt-1">Share your journey in real-time with trusted contacts until you arrive safely.</p>
      </div>

      <div className="flex gap-3 flex-wrap">
        {["📍 Live GPS Updates", "⏱️ ETA Tracking", "🔔 Deviation Alerts", "✅ Safe Arrival Confirm"].map((b) => (
          <span key={b} className="px-3 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 text-xs font-semibold">{b}</span>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {step === "idle" && (
          <motion.div key="idle" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <div className="glass-card p-6 space-y-5">
              <h3 className="font-syne font-semibold text-white">Start Journey Tracking</h3>

              {error && <div style={{ padding: "10px 14px", borderRadius: "10px", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#fca5a5", fontSize: "13px" }}>⚠️ {error}</div>}

              <div>
                <label style={labelStyle}>📍 Starting From</label>
                <input
                  value={form.from}
                  onChange={(e) => setForm((f) => ({ ...f, from: e.target.value }))}
                  placeholder="Your current location or address…"
                  style={inputStyle}
                  onFocus={(e) => { e.target.style.borderColor = "#7c3aed"; e.target.style.boxShadow = "0 0 0 3px rgba(124,58,237,0.2)"; e.target.style.background = "rgba(124,58,237,0.08)"; }}
                  onBlur={(e) => { e.target.style.borderColor = "rgba(255,255,255,0.12)"; e.target.style.boxShadow = "none"; e.target.style.background = "rgba(255,255,255,0.06)"; }}
                />
              </div>

              <div>
                <label style={labelStyle}>🏁 Going To</label>
                <input
                  value={form.to}
                  onChange={(e) => setForm((f) => ({ ...f, to: e.target.value }))}
                  placeholder="Your destination…"
                  style={inputStyle}
                  onFocus={(e) => { e.target.style.borderColor = "#7c3aed"; e.target.style.boxShadow = "0 0 0 3px rgba(124,58,237,0.2)"; e.target.style.background = "rgba(124,58,237,0.08)"; }}
                  onBlur={(e) => { e.target.style.borderColor = "rgba(255,255,255,0.12)"; e.target.style.boxShadow = "none"; e.target.style.background = "rgba(255,255,255,0.06)"; }}
                />
              </div>

              <div>
                <label style={labelStyle}>⏱️ Estimated Travel Time</label>
                <div className="flex gap-3 flex-wrap">
                  {[10, 20, 30, 45, 60, 90].map((m) => (
                    <button key={m} onClick={() => setForm((f) => ({ ...f, minutes: m }))}
                      style={{ padding: "8px 18px", borderRadius: "10px", fontSize: "14px", fontWeight: 600, cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s", background: form.minutes === m ? "linear-gradient(135deg,#7c3aed,#f472b6)" : "rgba(255,255,255,0.05)", color: form.minutes === m ? "white" : "rgba(248,244,255,0.5)", border: form.minutes === m ? "none" : "1px solid rgba(255,255,255,0.12)" }}>
                      {m}m
                    </button>
                  ))}
                </div>
              </div>

              <button onClick={startTrip} disabled={!form.from || !form.to}
                style={{ width: "100%", padding: "13px", borderRadius: "12px", border: "none", background: "linear-gradient(135deg,#7c3aed,#f472b6)", color: "white", fontSize: "15px", fontWeight: 600, cursor: "pointer", fontFamily: "inherit", opacity: !form.from || !form.to ? 0.5 : 1 }}>
                🚀 Start Safe Journey →
              </button>
            </div>

            <div className="glass-card p-6 mt-4">
              <h3 className="font-syne font-semibold text-white mb-4">How It Works</h3>
              <div className="space-y-3">
                {[
                  "Enter your start and destination, set estimated travel time",
                  "A shareable tracking link is generated for your emergency contacts",
                  "Your live GPS location updates automatically",
                  "If you miss your ETA, your contacts will be alerted",
                  "Mark Safe Arrival when you reach your destination",
                ].map((s, i) => (
                  <div key={i} className="flex gap-3 items-start">
                    <span className="w-6 h-6 rounded-full bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-xs font-bold text-purple-300 flex-shrink-0">{i + 1}</span>
                    <p className="text-sm text-white/60 pt-0.5">{s}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {step === "active" && trip && (
          <motion.div key="active" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <div className="glass-card p-5" style={{ borderColor: "rgba(34,197,94,0.25)" }}>
              <div className="flex items-center gap-3 mb-4">
                <span className="w-3 h-3 rounded-full bg-green-400 animate-pulse" />
                <span className="font-syne font-semibold text-green-400">Journey Active</span>
                <span className="ml-auto text-xs text-white/40">{positions.length} location updates</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-white/4 border border-white/8">
                  <div className="text-xs text-white/40 mb-1">From</div>
                  <div className="text-sm font-semibold text-white truncate">{trip.startAddress}</div>
                </div>
                <div className="p-3 rounded-xl bg-white/4 border border-white/8">
                  <div className="text-xs text-white/40 mb-1">To</div>
                  <div className="text-sm font-semibold text-white truncate">{trip.endAddress}</div>
                </div>
              </div>
              {trip.estimatedArrival && (
                <div className="mt-3 p-3 rounded-xl bg-white/4 border border-white/8">
                  <div className="text-xs text-white/40 mb-1">Expected Arrival</div>
                  <div className="text-sm font-semibold text-white">{new Date(trip.estimatedArrival).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</div>
                </div>
              )}
            </div>

            {shareUrl && (
              <div className="glass-card p-5">
                <h3 className="font-syne font-semibold text-white mb-3">Share With Trusted Contacts</h3>
                <div className="flex gap-2">
                  <input readOnly value={shareUrl} style={{ ...inputStyle, flex: 1, fontSize: "12px", color: "#a855f7", WebkitTextFillColor: "#a855f7" }} />
                  <button onClick={() => navigator.clipboard.writeText(shareUrl)}
                    style={{ padding: "10px 16px", borderRadius: "10px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.12)", color: "rgba(248,244,255,0.6)", fontSize: "13px", cursor: "pointer", fontFamily: "inherit", flexShrink: 0 }}>
                    Copy
                  </button>
                </div>
                <p className="text-xs text-white/30 mt-2">Anyone with this link can track your live location</p>
              </div>
            )}

            <button onClick={completeTrip}
              style={{ width: "100%", padding: "13px", borderRadius: "12px", background: "rgba(34,197,94,0.15)", border: "1px solid rgba(34,197,94,0.3)", color: "#4ade80", fontSize: "14px", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
              ✅ I've Arrived Safely — End Journey
            </button>
          </motion.div>
        )}

        {step === "completed" && (
          <motion.div key="done" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="glass-card p-12 text-center">
            <div className="text-6xl mb-5">✅</div>
            <h2 className="font-cormorant text-3xl text-white font-light mb-2">Safe Arrival Confirmed!</h2>
            <p className="text-white/50 text-sm mb-8">Your emergency contacts have been notified that you arrived safely.</p>
            <button onClick={() => { setStep("idle"); setTrip(null); setPositions([]); setForm({ from: "", to: "", minutes: 30 }); }}
              style={{ padding: "12px 32px", borderRadius: "12px", border: "none", background: "linear-gradient(135deg,#7c3aed,#f472b6)", color: "white", fontSize: "14px", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
              Start New Journey →
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
