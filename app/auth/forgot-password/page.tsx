// app/auth/forgot-password/page.tsx
"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [step, setStep] = useState<"email" | "sent" | "reset">("email");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function sendReset() {
    if (!email) return;
    setLoading(true); setError("");
    const res = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const d = await res.json();
    setLoading(false);
    if (d.success) setStep("sent");
    else setError(d.error || "Email not found");
  }

  async function resetPassword() {
    if (!otp || !newPassword) return;
    setLoading(true); setError("");
    const res = await fetch("/api/auth/forgot-password", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, otp, newPassword }),
    });
    const d = await res.json();
    setLoading(false);
    if (d.success) setStep("reset");
    else setError(d.error || "Invalid or expired OTP");
  }

  return (
    <div className="min-h-screen bg-navy flex items-center justify-center p-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Link href="/" className="font-syne font-black text-2xl gradient-text">SheCare</Link>
        </div>

        <div className="glass-card p-8 space-y-6">
          <AnimatePresence mode="wait">
            {step === "email" && (
              <motion.div key="email" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="text-center mb-6">
                  <div className="text-4xl mb-3">🔑</div>
                  <h1 className="font-cormorant text-2xl font-light text-white">Forgot Password?</h1>
                  <p className="text-sm text-white/40 mt-1">We'll send a reset OTP to your email</p>
                </div>
                {error && <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{error}</div>}
                <div>
                  <label className="block text-xs text-white/40 uppercase tracking-widest mb-1.5">Email Address</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com"
                    className="w-full px-4 py-3 rounded-xl bg-white/4 border border-white/10 text-white text-sm placeholder-white/20 outline-none focus:border-purple-500/50 transition-all" />
                </div>
                <button onClick={sendReset} disabled={!email || loading} className="w-full gradient-btn py-3 rounded-xl font-semibold text-sm mt-4 disabled:opacity-50">
                  {loading ? "Sending…" : "Send Reset OTP →"}
                </button>
              </motion.div>
            )}

            {step === "sent" && (
              <motion.div key="sent" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="text-center mb-6">
                  <div className="text-4xl mb-3">📧</div>
                  <h1 className="font-cormorant text-2xl font-light text-white">Check Your Email</h1>
                  <p className="text-sm text-white/40 mt-1">We sent a 6-digit OTP to <strong className="text-white">{email}</strong></p>
                </div>
                {error && <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm mb-4">{error}</div>}
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs text-white/40 uppercase tracking-widest mb-1.5">OTP Code</label>
                    <input value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="••••••" maxLength={6}
                      className="w-full px-4 py-3 rounded-xl bg-white/4 border border-white/10 text-white text-sm placeholder-white/20 outline-none focus:border-purple-500/50 transition-all text-center text-xl tracking-widest font-syne" />
                  </div>
                  <div>
                    <label className="block text-xs text-white/40 uppercase tracking-widest mb-1.5">New Password</label>
                    <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Min. 8 characters"
                      className="w-full px-4 py-3 rounded-xl bg-white/4 border border-white/10 text-white text-sm placeholder-white/20 outline-none focus:border-purple-500/50 transition-all" />
                  </div>
                  <button onClick={resetPassword} disabled={otp.length < 6 || !newPassword || loading} className="w-full gradient-btn py-3 rounded-xl font-semibold text-sm disabled:opacity-50">
                    {loading ? "Resetting…" : "Reset Password →"}
                  </button>
                  <button onClick={() => sendReset()} className="w-full text-xs text-purple-400 hover:text-purple-300 transition-colors">Didn't receive it? Resend OTP</button>
                </div>
              </motion.div>
            )}

            {step === "reset" && (
              <motion.div key="done" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-4">
                <div className="text-5xl mb-4">🎉</div>
                <h2 className="font-cormorant text-2xl text-white font-light mb-2">Password Reset!</h2>
                <p className="text-white/50 text-sm mb-6">Your password has been updated successfully.</p>
                <Link href="/auth/login" className="gradient-btn px-8 py-3 rounded-xl font-semibold text-sm inline-block">Sign In Now →</Link>
              </motion.div>
            )}
          </AnimatePresence>

          {step !== "reset" && (
            <p className="text-center text-xs text-white/30">
              Remember your password? <Link href="/auth/login" className="text-purple-400 hover:text-purple-300">Sign in</Link>
            </p>
          )}
        </div>
      </motion.div>
    </div>
  );
}
