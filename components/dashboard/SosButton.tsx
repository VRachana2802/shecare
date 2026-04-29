// components/dashboard/SosButton.tsx
"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSosStore } from "@/lib/store";
import { getCurrentPosition } from "@/lib/utils";

export function SosButton() {
  const { isActive, alertId, activate, deactivate } = useSosStore();
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");
  const [confirmResolve, setConfirmResolve] = useState(false);

  async function triggerSos() {
    if (isActive) { setConfirmResolve(true); return; }
    setLoading(true);
    setStatus("Getting your location…");
    try {
      const pos = await getCurrentPosition();
      setStatus("Sending SOS alert…");
      const res = await fetch("/api/sos/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        }),
      });
      const data = await res.json();
      if (data.success) {
        activate(data.data.alertId);
        setStatus("✓ SOS sent! Contacts notified.");
      } else {
        setStatus("Failed: " + data.error);
      }
    } catch (err: any) {
      setStatus(err.message.includes("denied") ? "Location access denied" : "Failed to get location");
    } finally {
      setLoading(false);
    }
  }

  async function resolveSos() {
    setLoading(true);
    await fetch("/api/sos/create", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ alertId, notes: "Resolved by user" }),
    });
    deactivate();
    setStatus("Alert resolved. Stay safe! 💜");
    setConfirmResolve(false);
    setLoading(false);
  }

  return (
    <div className="glass-card p-5 flex flex-col items-center gap-4 h-full">
      <div className="text-sm font-semibold text-white/60 uppercase tracking-widest">Emergency SOS</div>

      <motion.button
        onClick={triggerSos}
        disabled={loading}
        className={`relative w-32 h-32 rounded-full font-syne font-black text-white text-lg transition-all ${
          isActive
            ? "bg-red-600 sos-pulse"
            : "bg-gradient-to-br from-red-500 to-red-700 hover:scale-105"
        } shadow-2xl disabled:opacity-70`}
        whileTap={{ scale: 0.95 }}
      >
        {loading ? (
          <motion.div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full mx-auto" animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} />
        ) : (
          <>
            <div className="text-3xl mb-1">🆘</div>
            <div className="text-sm">{isActive ? "ACTIVE" : "SOS"}</div>
          </>
        )}
        {isActive && (
          <span className="absolute inset-0 rounded-full border-2 border-red-400 animate-ping opacity-50" />
        )}
      </motion.button>

      <AnimatePresence>
        {status && (
          <motion.p
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`text-xs text-center ${isActive ? "text-red-400" : "text-green-400"}`}
          >
            {status}
          </motion.p>
        )}
      </AnimatePresence>

      {isActive && !confirmResolve && (
        <p className="text-xs text-red-400/80 text-center">Tap again to resolve alert</p>
      )}

      {confirmResolve && (
        <div className="flex gap-2 w-full">
          <button onClick={resolveSos} className="flex-1 py-2 rounded-lg bg-green-500/20 border border-green-500/30 text-green-400 text-xs font-semibold hover:bg-green-500/30 transition-all">
            ✓ I&apos;m Safe
          </button>
          <button onClick={() => setConfirmResolve(false)} className="flex-1 py-2 rounded-lg bg-white/5 border border-white/10 text-white/50 text-xs font-semibold hover:bg-white/8 transition-all">
            Cancel
          </button>
        </div>
      )}

      <p className="text-[11px] text-white/30 text-center leading-relaxed">
        One tap sends your live GPS location to all trusted contacts & alerts nearby help.
      </p>
    </div>
  );
}
