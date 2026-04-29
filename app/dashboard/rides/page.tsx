"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const inputStyle = {
  width: "100%",
  padding: "12px 16px",
  borderRadius: "12px",
  border: "1px solid rgba(255,255,255,0.12)",
  background: "rgba(255,255,255,0.06)",
  color: "#f8f4ff",
  WebkitTextFillColor: "#f8f4ff",
  fontSize: "14px",
  outline: "none",
  fontFamily: "inherit",
  transition: "all 0.3s",
};

const focusStyle = { borderColor: "#7c3aed", boxShadow: "0 0 0 3px rgba(124,58,237,0.2)", background: "rgba(124,58,237,0.08)" };
const blurStyle = { borderColor: "rgba(255,255,255,0.12)", boxShadow: "none", background: "rgba(255,255,255,0.06)" };

export default function RidesPage() {
  const [step, setStep] = useState<"form" | "searching" | "matched" | "history">("form");
  const [pickup, setPickup] = useState("");
  const [drop, setDrop] = useState("");
  const [rideData, setRideData] = useState<any>(null);
  const [rides, setRides] = useState<any[]>([]);
  const [error, setError] = useState("");

  async function bookRide() {
    if (!pickup || !drop) { setError("Please enter both pickup and drop locations."); return; }
    setError("");
    setStep("searching");
    try {
      const res = await fetch("/api/rides/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pickupLat: 17.3850 + Math.random() * 0.01,
          pickupLng: 78.4867 + Math.random() * 0.01,
          dropLat: 17.4156 + Math.random() * 0.01,
          dropLng: 78.4347 + Math.random() * 0.01,
          pickupAddress: pickup,
          dropAddress: drop,
        }),
      });
      const data = await res.json();
      if (data.success) { setRideData(data.data); setStep("matched"); }
      else { setError(data.error || "Failed to book ride"); setStep("form"); }
    } catch { setError("Something went wrong. Please try again."); setStep("form"); }
  }

  async function loadHistory() {
    const res = await fetch("/api/rides/book");
    const d = await res.json();
    if (d.success) setRides(d.data);
    setStep("history");
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-cormorant text-3xl font-light text-white">Women-Only <em className="gradient-text">Safe Rides</em></h1>
          <p className="text-white/50 text-sm mt-1">Book verified female drivers only. Safety PIN + live tracking on every ride.</p>
        </div>
        <button onClick={loadHistory} className="glass-card px-4 py-2 text-sm text-white/60 hover:text-white transition-all">
          📋 My Ride History
        </button>
      </div>

      <div className="flex gap-3 flex-wrap">
        {["✅ Verified Drivers Only", "🔒 Safety OTP", "📍 Live Tracking", "⭐ Rating System"].map((b) => (
          <span key={b} className="px-3 py-1.5 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-semibold">{b}</span>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {step === "form" && (
          <motion.div key="form" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="glass-card p-6 space-y-5">
            <h3 className="font-syne font-semibold text-white">Book a Safe Ride</h3>
            {error && <div style={{ padding: "10px 14px", borderRadius: "10px", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#fca5a5", fontSize: "13px" }}>⚠️ {error}</div>}
            <div>
              <label style={{ display: "block", fontSize: "11px", fontWeight: 600, color: "rgba(248,244,255,0.45)", textTransform: "uppercase" as const, letterSpacing: "1.5px", marginBottom: "6px" }}>📍 Pickup Location</label>
              <input value={pickup} onChange={(e) => setPickup(e.target.value)} placeholder="Enter pickup address…"
                style={inputStyle}
                onFocus={(e) => Object.assign(e.target.style, focusStyle)}
                onBlur={(e) => Object.assign(e.target.style, blurStyle)} />
            </div>
            <div>
              <label style={{ display: "block", fontSize: "11px", fontWeight: 600, color: "rgba(248,244,255,0.45)", textTransform: "uppercase" as const, letterSpacing: "1.5px", marginBottom: "6px" }}>🏁 Drop Location</label>
              <input value={drop} onChange={(e) => setDrop(e.target.value)} placeholder="Enter destination…"
                style={inputStyle}
                onFocus={(e) => Object.assign(e.target.style, focusStyle)}
                onBlur={(e) => Object.assign(e.target.style, blurStyle)} />
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              {[{ type: "Scooty", icon: "🛺", eta: "5 min", price: "₹50–80" }, { type: "Auto", icon: "🚐", eta: "8 min", price: "₹80–120" }, { type: "Cab", icon: "🚗", eta: "10 min", price: "₹120–200" }].map((v) => (
                <div key={v.type} className="p-3 rounded-xl bg-white/4 border border-white/10 hover:border-purple-500/30 transition-all cursor-pointer">
                  <div className="text-2xl mb-1">{v.icon}</div>
                  <div className="text-xs font-semibold text-white">{v.type}</div>
                  <div className="text-[10px] text-white/40">{v.eta} · {v.price}</div>
                </div>
              ))}
            </div>
            <button onClick={bookRide} disabled={!pickup || !drop}
              style={{ width: "100%", padding: "13px", borderRadius: "12px", border: "none", background: "linear-gradient(135deg,#7c3aed,#f472b6)", color: "white", fontSize: "15px", fontWeight: 600, cursor: "pointer", fontFamily: "inherit", opacity: !pickup || !drop ? 0.5 : 1 }}>
              Find Verified Female Driver →
            </button>
          </motion.div>
        )}

        {step === "searching" && (
          <motion.div key="searching" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-12 flex flex-col items-center gap-4">
            <div className="relative">
              <div className="w-16 h-16 rounded-full bg-purple-500/20 flex items-center justify-center text-3xl">🚗</div>
              <span className="absolute inset-0 rounded-full border-2 border-purple-500/40 animate-ping" />
            </div>
            <p className="font-syne font-semibold text-white">Finding nearest verified driver…</p>
            <p className="text-xs text-white/40 text-center">Searching only verified female drivers in your area</p>
          </motion.div>
        )}

        {step === "matched" && rideData && (
          <motion.div key="matched" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="glass-card p-6 space-y-4">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-green-500/10 border border-green-500/20">
              <span className="text-2xl">✅</span>
              <div>
                <p className="font-semibold text-green-400 text-sm">Ride Confirmed!</p>
                <p className="text-xs text-white/50">Your safe ride has been booked.</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-white/4 border border-white/8 text-center">
                <div className="text-3xl mb-2">👩</div>
                <p className="font-semibold text-sm text-white">Verified Driver</p>
                <p className="text-xs text-white/40">{rideData.driver?.vehicleType ?? "Scooty"} · ⭐ {rideData.driver?.rating ?? 4.9}</p>
              </div>
              <div className="p-4 rounded-xl bg-white/4 border border-white/8 text-center">
                <div className="font-syne font-black text-4xl text-purple-300">{rideData.otp}</div>
                <p className="text-xs text-white/40 mt-1">Safety OTP</p>
                <p className="text-[10px] text-white/30">Share only with driver</p>
              </div>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-white/4 border border-white/8">
              <span className="text-sm text-white/60">Estimated Fare</span>
              <span className="font-syne font-bold text-white">₹{rideData.fareEstimate}</span>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep("form")} style={{ flex: 1, padding: "10px", borderRadius: "10px", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", color: "#f87171", fontSize: "13px", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                Cancel Ride
              </button>
              <button style={{ flex: 1, padding: "10px", borderRadius: "10px", border: "none", background: "linear-gradient(135deg,#7c3aed,#f472b6)", color: "white", fontSize: "13px", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                📍 Track Ride
              </button>
            </div>
          </motion.div>
        )}

        {step === "history" && (
          <motion.div key="history" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="glass-card overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-white/8">
              <h3 className="font-syne font-semibold text-white">Ride History</h3>
              <button onClick={() => setStep("form")} className="text-xs text-purple-400 hover:text-purple-300">+ Book New</button>
            </div>
            {rides.length === 0 ? (
              <div className="text-center py-12 text-white/30 text-sm">No rides yet</div>
            ) : (
              <div className="divide-y divide-white/5">
                {rides.map((r) => (
                  <div key={r.id} className="flex items-center gap-4 p-4">
                    <span className="text-2xl">🚗</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{r.pickupAddress ?? "Pickup"} → {r.dropAddress ?? "Drop"}</p>
                      <p className="text-xs text-white/40">₹{r.actualFare ?? r.fareEstimate ?? "—"}</p>
                    </div>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${r.status === "COMPLETED" ? "bg-green-500/15 text-green-400" : r.status === "CANCELLED" ? "bg-red-500/15 text-red-400" : "bg-amber-500/15 text-amber-400"}`}>
                      {r.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
