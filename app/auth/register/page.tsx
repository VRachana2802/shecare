"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (form.name.trim().length < 2) { setError("Please enter your full name."); return; }
    if (!form.email.includes("@")) { setError("Please enter a valid email address."); return; }
    if (form.password.length < 8) { setError("Password must be at least 8 characters."); return; }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.name.trim(), email: form.email.trim().toLowerCase(), password: form.password, phone: form.phone.trim() || undefined }),
      });
      const data = await res.json();
      if (!data.success) { setError(data.error || "Registration failed. Please try again."); setLoading(false); return; }

      const signInRes = await signIn("credentials", { email: form.email.trim().toLowerCase(), password: form.password, redirect: false });
      if (signInRes?.ok) router.push("/dashboard");
      else router.push("/auth/login?registered=true");
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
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
        .submit-btn { width:100%; padding:13px; border-radius:12px; border:none; background:linear-gradient(135deg,#7c3aed,#f472b6); color:#fff; font-size:15px; font-weight:600; cursor:pointer; transition:all 0.3s; font-family:inherit; }
        .submit-btn:hover:not(:disabled) { opacity:0.9; transform:translateY(-1px); }
        .submit-btn:disabled { opacity:0.6; cursor:not-allowed; }
      `}</style>

      {/* Left panel */}
      <div className="hidden lg:flex flex-1 relative overflow-hidden items-center justify-center p-16">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1551836022-deb4988cc6c0?w=900&q=80')", filter: "blur(2px) saturate(0.6)", opacity: 0.25 }} />
        <div className="absolute inset-0" style={{ background: "linear-gradient(135deg, rgba(124,58,237,0.8), rgba(244,114,182,0.5))" }} />
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 text-center">
          <div className="text-5xl mb-6">💜</div>
          <h2 style={{ fontFamily: "var(--font-cormorant, serif)", fontSize: "2rem", fontWeight: 300, fontStyle: "italic", color: "white", lineHeight: 1.4 }}>
            Join 1 million women<br />staying safe together
          </h2>
          <div style={{ marginTop: "28px", display: "flex", flexDirection: "column", gap: "12px", textAlign: "left", maxWidth: "300px" }}>
            {["One-tap SOS with live location", "Verified women-only rides", "Period & wellness tracking", "Sisterhood community support"].map((f) => (
              <div key={f} style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "14px", color: "rgba(255,255,255,0.85)" }}>
                <span style={{ color: "#f472b6" }}>✓</span> {f}
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-8 overflow-y-auto" style={{ background: "#0d0d26" }}>
        <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} style={{ width: "100%", maxWidth: "420px", paddingTop: "20px", paddingBottom: "20px" }}>

          <div style={{ marginBottom: "32px" }}>
            <Link href="/" style={{ fontFamily: "var(--font-syne, sans-serif)", fontWeight: 800, fontSize: "1.5rem", background: "linear-gradient(135deg,#f472b6,#a855f7)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>SheCare</Link>
            <h1 style={{ fontFamily: "var(--font-cormorant, serif)", fontSize: "2rem", fontWeight: 300, color: "white", marginTop: "16px", marginBottom: "4px" }}>Create Account</h1>
            <p style={{ fontSize: "14px", color: "rgba(248,244,255,0.5)" }}>Start your safety journey today</p>
          </div>

          {error && (
            <div style={{ marginBottom: "16px", padding: "12px 16px", borderRadius: "12px", background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.35)", color: "#fca5a5", fontSize: "13px", lineHeight: 1.5 }}>
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {[
              { label: "Full Name", key: "name", type: "text", placeholder: "Priya Sharma", auto: "name" },
              { label: "Email Address", key: "email", type: "email", placeholder: "you@example.com", auto: "email" },
              { label: "Phone Number (optional)", key: "phone", type: "tel", placeholder: "+91 98765 43210", auto: "tel" },
              { label: "Password", key: "password", type: "password", placeholder: "At least 8 characters", auto: "new-password" },
            ].map(({ label, key, type, placeholder, auto }) => (
              <div key={key}>
                <label style={{ display: "block", fontSize: "11px", fontWeight: 600, color: "rgba(248,244,255,0.45)", textTransform: "uppercase", letterSpacing: "1.5px", marginBottom: "6px" }}>{label}</label>
                <input type={type} value={(form as any)[key]} onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                  required={key !== "phone"} placeholder={placeholder} autoComplete={auto} className="auth-input" />
              </div>
            ))}

            <p style={{ fontSize: "12px", color: "rgba(248,244,255,0.3)", lineHeight: 1.6 }}>
              By creating an account you agree to our{" "}
              <Link href="#" style={{ color: "#a855f7" }}>Privacy Policy</Link> and{" "}
              <Link href="#" style={{ color: "#a855f7" }}>Terms of Service</Link>.
            </p>

            <button type="submit" disabled={loading} className="submit-btn">
              {loading ? "Creating account…" : "Create My Account →"}
            </button>
          </form>

          <p style={{ textAlign: "center", marginTop: "24px", fontSize: "13px", color: "rgba(248,244,255,0.4)" }}>
            Already have an account?{" "}
            <Link href="/auth/login" style={{ color: "#a855f7", fontWeight: 500 }}>Sign in</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
