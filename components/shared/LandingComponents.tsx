"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);
  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-4 transition-all duration-300 ${scrolled ? "bg-[#0a0a1a]/90 backdrop-blur-2xl border-b border-white/8 shadow-2xl" : ""}`}>
      <Link href="/" className="font-syne font-black text-2xl gradient-text">SheCare</Link>
      <div className="hidden md:flex gap-8 items-center">
        {["Features", "About", "Safety"].map((item) => (
          <a key={item} href={`#${item.toLowerCase()}`} className="text-sm font-medium text-white/50 hover:text-white transition-colors">{item}</a>
        ))}
      </div>
      <div className="flex gap-3">
        <Link href="/auth/login" className="px-4 py-2 rounded-full border border-white/15 text-sm font-medium text-white hover:border-purple-500/50 transition-all">Sign In</Link>
        <Link href="/auth/register" className="px-4 py-2 rounded-full gradient-btn text-sm font-semibold">Get Started</Link>
      </div>
    </nav>
  );
}

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden px-6">
      <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=1600&q=80')", filter: "blur(3px) saturate(0.6)", opacity: 0.2, transform: "scale(1.05)" }} />
      <div className="absolute inset-0 bg-gradient-to-br from-[#0a0a1a] via-[#0a0a1a]/80 to-purple-900/20" />
      <div className="relative z-10 max-w-4xl text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-pink-500/30 bg-pink-500/8 text-pink-300 text-xs font-semibold mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-pink-400 animate-pulse" />
            Trusted by 1M+ Women Worldwide
          </div>
        </motion.div>
        <motion.h1 initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.8 }} className="font-cormorant text-6xl md:text-8xl font-light text-white leading-none tracking-tight mb-6">
          Your Safety.<br />Your Strength.<br /><em className="gradient-text">Your SheCare.</em>
        </motion.h1>
        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.7 }} className="text-lg text-white/50 max-w-xl mx-auto leading-relaxed mb-10">
          An all-in-one platform for women's safety, wellness, emergency support, trusted travel, and care.
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="flex gap-4 justify-center flex-wrap mb-16">
          <Link href="/auth/register" className="px-8 py-4 rounded-full gradient-btn font-semibold text-lg">Get Started →</Link>
          <Link href="/auth/login" className="px-8 py-4 rounded-full border border-white/15 text-white font-semibold text-lg hover:border-purple-500/50 transition-all">Sign In</Link>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="flex flex-wrap gap-4 justify-center">
          {[
            { icon: "🕐", label: "24/7 Support" },
            { icon: "🚨", label: "Live SOS Alerts" },
            { icon: "👩‍👩‍👧", label: "Women Network" },
            { icon: "🚗", label: "Safe Rides" },
          ].map((s) => (
            <div key={s.label} className="flex items-center gap-3 px-5 py-3 rounded-2xl glass-card hover:-translate-y-1 transition-all">
              <span className="text-xl">{s.icon}</span>
              <span className="text-sm font-semibold text-white">{s.label}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

const features = [
  { icon: "🚨", title: "Emergency SOS", desc: "One-tap panic button sends live GPS to trusted contacts and alerts nearby help instantly.", tags: ["GPS", "Auto-Alert"] },
  { icon: "🗺️", title: "Live Safe Tracking", desc: "Share your route with family. Get ETA updates and route deviation alerts automatically.", tags: ["Real-time", "Family"] },
  { icon: "🚗", title: "Women-Only Rides", desc: "Book verified female drivers only. Safety OTP and live tracking on every single trip.", tags: ["Verified", "OTP"] },
  { icon: "🌸", title: "Period Wellness", desc: "Track cycles, ovulation, symptoms, mood, and get personalized health reminders.", tags: ["Tracker", "Insights"] },
  { icon: "👭", title: "Sisterhood Forum", desc: "A safe, moderated community where women share experiences and support each other.", tags: ["Community", "Anonymous"] },
  { icon: "🛍️", title: "Hygiene Store", desc: "Premium period care products with doorstep delivery and easy ordering.", tags: ["Delivery", "Care"] },
  { icon: "📱", title: "Fake Call Escape", desc: "Instantly trigger a realistic fake incoming call to escape uncomfortable situations.", tags: ["Instant", "Discreet"] },
  { icon: "🔒", title: "Incident Reporting", desc: "Report harassment anonymously with evidence upload and AI categorization.", tags: ["Anonymous", "Secure"] },
  { icon: "🤖", title: "AI Safety Assistant", desc: "24/7 AI chatbot for safety advice, health guidance, and emergency support.", tags: ["AI", "24/7"] },
];

export function FeaturesSection() {
  return (
    <section id="features" className="py-24 px-8 bg-[#0f0f2e]">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <span className="section-badge">Core Features</span>
          <h2 className="font-cormorant text-5xl font-light text-white mt-3 mb-4">Everything She Needs, <em className="gradient-text">In One Place</em></h2>
          <p className="text-white/50 max-w-xl mx-auto">Comprehensive safety, wellness, and support tools thoughtfully designed for every woman.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f) => (
            <div key={f.title} className="glass-card p-7 group hover:-translate-y-2 hover:border-purple-500/30 transition-all relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-purple-500 to-pink-500 opacity-0 group-hover:opacity-100 transition-all" />
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/20 flex items-center justify-center text-2xl mb-5">{f.icon}</div>
              <h3 className="font-syne font-bold text-white mb-2">{f.title}</h3>
              <p className="text-sm text-white/50 leading-relaxed mb-4">{f.desc}</p>
              <div className="flex gap-2 flex-wrap">
                {f.tags.map((t) => <span key={t} className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300">{t}</span>)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function StatsSection() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [counts, setCounts] = useState([0, 0, 0, 0]);
  const targets = [1000000, 50000, 10000, 99.9];
  const labels = ["Women Protected", "Daily Alerts Managed", "Drivers Verified", "% Platform Reliability"];
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.3 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  useEffect(() => {
    if (!visible) return;
    const start = Date.now();
    const tick = () => {
      const p = Math.min((Date.now() - start) / 2000, 1);
      setCounts(targets.map((t) => p * t));
      if (p < 1) requestAnimationFrame(tick);
      else setCounts(targets);
    };
    requestAnimationFrame(tick);
  }, [visible]);
  function fmt(n: number, i: number) {
    if (i === 3) return n.toFixed(1) + "%";
    if (n >= 1000) return (n / 1000).toFixed(0) + "K+";
    return Math.floor(n).toString();
  }
  return (
    <section id="about" ref={ref} className="py-24 px-8 bg-[#0a0a1a]">
      <div className="text-center mb-14">
        <span className="section-badge">Our Impact</span>
        <h2 className="font-cormorant text-5xl font-light text-white mt-3">Numbers That <em className="gradient-text">Tell Our Story</em></h2>
      </div>
      <div className="max-w-4xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-6">
        {targets.map((_, i) => (
          <div key={i} className="glass-card p-8 text-center hover:-translate-y-2 transition-all">
            <div className="font-syne font-black text-3xl gradient-text mb-2">{fmt(counts[i], i)}</div>
            <div className="text-sm text-white/50">{labels[i]}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

const testimonials = [
  { name: "Priya Sharma", loc: "Chennai, TN", text: "SheCare's SOS feature saved me during a late-night walk. My family knew exactly where I was in seconds. I can't imagine life without it.", initials: "P", color: "from-purple-500 to-pink-500" },
  { name: "Ananya Reddy", loc: "Hyderabad, TS", text: "The women-only rides are a game changer. I finally feel safe commuting late at night. The drivers are professional and fully verified.", initials: "A", color: "from-blue-500 to-purple-500" },
  { name: "Meera Krishnan", loc: "Bangalore, KA", text: "The period tracker feels so personal. It's like having a caring companion who truly understands my body and my needs.", initials: "M", color: "from-green-500 to-blue-500" },
];

export function TestimonialsSection() {
  return (
    <section className="py-24 px-8 bg-[#0f0f2e]">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-14">
          <span className="section-badge">Testimonials</span>
          <h2 className="font-cormorant text-5xl font-light text-white mt-3">Voices of the <em className="gradient-text">SheCare Sisterhood</em></h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <div key={t.name} className="glass-card p-7 hover:-translate-y-1 hover:border-pink-500/20 transition-all">
              <div className="text-yellow-400 text-sm mb-4">★★★★★</div>
              <p className="font-cormorant text-lg font-light italic text-white/90 leading-relaxed mb-6">"{t.text}"</p>
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${t.color} flex items-center justify-center font-bold text-white text-sm`}>{t.initials}</div>
                <div>
                  <p className="text-sm font-semibold text-white">{t.name}</p>
                  <p className="text-xs text-white/40">{t.loc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Trust Section (replaces App Download) ─────────────────
export function AppDownloadSection() {
  const trustItems = [
    { icon: "🔐", title: "End-to-End Encrypted", desc: "All alerts and communications are fully encrypted using military-grade protocols." },
    { icon: "✅", title: "Verified Drivers Only", desc: "Every driver undergoes background verification, identity check, and safety training." },
    { icon: "🛡️", title: "Identity Protection", desc: "Your personal information is never shared without your explicit consent." },
    { icon: "💳", title: "Secure Payments", desc: "PCI-DSS compliant payment gateway with fraud detection and secure tokenization." },
    { icon: "🏛️", title: "Privacy First", desc: "Zero third-party data selling. Architecture designed around your privacy." },
  ];
  return (
    <section id="safety" className="py-24 px-8 bg-[#0a0a1a]">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <span className="section-badge">Security & Trust</span>
          <h2 className="font-cormorant text-5xl font-light text-white mt-3">Your Privacy, <em className="gradient-text">Our Promise</em></h2>
          <p className="text-white/50 max-w-lg mx-auto mt-4">Built with security-first architecture so every woman can feel safe using SheCare.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {trustItems.map((item) => (
            <div key={item.title} className="glass-card p-6 text-center hover:-translate-y-2 hover:border-purple-500/30 transition-all">
              <div className="text-3xl mb-3">{item.icon}</div>
              <h3 className="font-syne font-semibold text-white text-sm mb-2">{item.title}</h3>
              <p className="text-xs text-white/40 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FooterSection() {
  return (
    <footer className="bg-[#13132a] border-t border-white/8 py-16 px-8">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          <div>
            <div className="font-syne font-black text-2xl gradient-text mb-3">SheCare</div>
            <p className="text-sm text-white/40 leading-relaxed">The trusted platform for women's safety, wellness, and empowerment. Built for every woman.</p>
            <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              All Systems Operational
            </div>
          </div>
          {[
            { title: "Company", links: ["About Us", "Careers", "Press", "Contact"] },
            { title: "Features", links: ["SOS Protection", "Safe Rides", "Period Tracker", "Community Forum"] },
            { title: "Support", links: ["Help Center", "Privacy Policy", "Terms of Service", "Safety Guidelines"] },
          ].map((col) => (
            <div key={col.title}>
              <h4 className="font-syne font-bold text-sm text-white mb-4">{col.title}</h4>
              <ul className="space-y-2">
                {col.links.map((l) => <li key={l}><a href="#" className="text-sm text-white/40 hover:text-white/70 transition-colors">{l}</a></li>)}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-white/8 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-white/30">© 2026 SheCare Technologies Pvt. Ltd. All rights reserved.</p>
          <div className="flex gap-3">
            {[
              { label: "X", href: "#" },
              { label: "LinkedIn", href: "#" },
              { label: "Instagram", href: "#" },
            ].map((s) => (
              <a key={s.label} href={s.href} className="px-3 py-1.5 rounded-lg glass-card text-xs text-white/40 hover:text-purple-300 hover:border-purple-500/40 transition-all">{s.label}</a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
