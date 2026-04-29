"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import { Suspense } from "react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const registered = searchParams.get("registered");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError("");
    const res = await signIn("credentials", { email: email.trim().toLowerCase(), password, redirect: false });
    setLoading(false);
    if (res?.ok) router.push("/dashboard");
    else setError("Invalid email or password. Please try again.");
  }

  return (
    <div className="min-h-screen flex" style={{ background: "#0a0a1a" }}>
      <style>{`
        input:-webkit-autofill, input:-webkit-autofill:hover, input:-webkit-autofill:focus {
          -webkit-box-shadow: 0 0 0 30px #1a1035 inset !important;
          -webkit-text-fill-color: #f8f4ff !important;
        }
        .auth-input { width:100%; padding:12px 16px; border-radius:12px; border:1px solid rgba(255,255,255,0.12); background:rgba(255,255,255,0.06); color:#f8f4ff; font-size:14px; outline:none; transition:all 0.3s; font-family:inherit; }
        .auth-input::placeholder { color:rgba(248,244,255,0.3); }
        .auth-input:focus { border-color:#7c3aed; box-shadow:0 0 0 3px rgba(124,58,237,0.2); background:rgba(124,58,237,0.08); }
        .sign-in-btn { width:100%; padding:13px; border-radius:12px; border:none; background:linear-gradient(135deg,#7c3aed,#f472b6); color:#fff; font-size:15px; font-weight:600; cursor:pointer; transition:all 0.3s; font-family:inherit; }
        .sign-in-btn:hover:not(:disabled) { opacity:0.9; transform:translateY(-1px); }
        .sign-in-btn:disabled { opacity:0.6; cursor:not-allowed; }
      `}</style>

      {/* Left panel */}
      <div className="hidden lg:flex flex-1 relative overflow-hidden items-center justify-center p-16">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=900&q=80')", filter: "blur(2px) saturate(0.7)", opacity: 0.25 }} />
        <div className="absolute inset-0" style={{ background: "linear-gradient(135deg, rgba(124,58,237,0.8), rgba(244,114,182,0.5))" }} />
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 text-center">
          <div className="text-5xl mb-6">🌸</div>
          <blockquote style={{ fontFamily: "var(--font-cormorant, serif)", fontSize: "1.8rem", fontWeight: 300, fontStyle: "italic", color: "white", lineHeight: 1.5, maxWidth: "360px" }}>
            "A strong woman stands for herself. A stronger woman stands for everyone."
          </blockquote>
          <p style={{ marginTop: "20px", color: "rgba(255,255,255,0.6)", fontSize: "13px" }}>— SheCare Mission</p>
        </motion.div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-8" style={{ background: "#0d0d26" }}>
        <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} style={{ width: "100%", maxWidth: "420px" }}>

          <div style={{ marginBottom: "32px" }}>
            <Link href="/" style={{ fontFamily: "var(--font-syne, sans-serif)", fontWeight: 800, fontSize: "1.5rem", background: "linear-gradient(135deg,#f472b6,#a855f7)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>SheCare</Link>
            <h1 style={{ fontFamily: "var(--font-cormorant, serif)", fontSize: "2rem", fontWeight: 300, color: "white", marginTop: "16px", marginBottom: "4px" }}>Welcome Back</h1>
            <p style={{ fontSize: "14px", color: "rgba(248,244,255,0.5)" }}>Sign in to your SheCare account</p>
          </div>

          {registered && (
            <div style={{ marginBottom: "16px", padding: "12px 16px", borderRadius: "12px", background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.3)", color: "#86efac", fontSize: "13px" }}>
              ✅ Account created successfully! Please sign in.
            </div>
          )}

          {error && (
            <div style={{ marginBottom: "16px", padding: "12px 16px", borderRadius: "12px", background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.35)", color: "#fca5a5", fontSize: "13px" }}>
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div>
              <label style={{ display: "block", fontSize: "11px", fontWeight: 600, color: "rgba(248,244,255,0.45)", textTransform: "uppercase", letterSpacing: "1.5px", marginBottom: "6px" }}>Email Address</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" autoComplete="email" className="auth-input" />
            </div>
            <div>
              <label style={{ display: "block", fontSize: "11px", fontWeight: 600, color: "rgba(248,244,255,0.45)", textTransform: "uppercase", letterSpacing: "1.5px", marginBottom: "6px" }}>Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="••••••••" autoComplete="current-password" className="auth-input" />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", color: "rgba(248,244,255,0.5)", cursor: "pointer" }}>
                <input type="checkbox" style={{ accentColor: "#7c3aed" }} /> Remember me
              </label>
              <Link href="/auth/forgot-password" style={{ fontSize: "13px", color: "#a855f7" }}>Forgot password?</Link>
            </div>
            <button type="submit" disabled={loading} className="sign-in-btn">
              {loading ? "Signing in…" : "Sign In →"}
            </button>
          </form>

          <p style={{ textAlign: "center", marginTop: "24px", fontSize: "13px", color: "rgba(248,244,255,0.4)" }}>
            Don&apos;t have an account?{" "}
            <Link href="/auth/register" style={{ color: "#a855f7", fontWeight: 500 }}>Create one</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: "100vh", background: "#0a0a1a" }} />}>
      <LoginForm />
    </Suspense>
  );
}
