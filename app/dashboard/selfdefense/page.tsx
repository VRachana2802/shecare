// app/dashboard/selfdefense/page.tsx
"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const TUTORIALS = [
  {
    id: 1, title: "Wrist Grab Escape", level: "Beginner", duration: "3 min",
    icon: "✋", color: "from-green-500/20 to-teal-500/20", border: "border-green-500/20",
    steps: ["Rotate your wrist toward the attacker's thumb — this is the weakest point of their grip.", "Pull sharply downward while rotating. This breaks most wrist grabs.", "Create distance immediately and move toward a public area.", "Shout loudly to attract attention."],
  },
  {
    id: 2, title: "Palm Strike Basics", level: "Beginner", duration: "4 min",
    icon: "👊", color: "from-orange-500/20 to-red-500/20", border: "border-orange-500/20",
    steps: ["Curl your fingers back so your palm is flat and firm.", "Strike with the heel of your palm — not your fingers.", "Target the nose or chin for maximum impact.", "Always follow up with distance and escape — never stay to fight."],
  },
  {
    id: 3, title: "Bear Hug Defense", level: "Intermediate", duration: "5 min",
    icon: "🤸", color: "from-purple-500/20 to-blue-500/20", border: "border-purple-500/20",
    steps: ["If grabbed from behind, immediately drop your weight by bending your knees.", "Stomp forcefully on the attacker's foot with your heel.", "Throw your head back into their face.", "Elbow strike to the ribs, then escape forward."],
  },
  {
    id: 4, title: "Situational Awareness", level: "Essential", duration: "2 min",
    icon: "👁️", color: "from-amber-500/20 to-yellow-500/20", border: "border-amber-500/20",
    steps: ["Scan your environment regularly — exits, people, potential threats.", "Trust your gut. If something feels wrong, leave immediately.", "Avoid looking at your phone while walking in unfamiliar areas.", "Walk with confidence and purpose — appear aware and alert."],
  },
  {
    id: 5, title: "Escape from Chokehold", level: "Intermediate", duration: "4 min",
    icon: "🚨", color: "from-red-500/20 to-rose-500/20", border: "border-red-500/20",
    steps: ["Tuck your chin to protect your airway.", "Immediately raise both arms high, then bring them down forcefully between the attacker's arms.", "Simultaneously step sideways and backward.", "Use elbow or hammer fist strike, then run."],
  },
  {
    id: 6, title: "Using Everyday Objects", level: "Essential", duration: "3 min",
    icon: "🔑", color: "from-indigo-500/20 to-purple-500/20", border: "border-indigo-500/20",
    steps: ["Keys held between fingers can deter an attacker.", "A bag or purse can be swung as a shield or distraction.", "An umbrella provides reach — use the tip to create space.", "Loud screaming and any noise-making device buys time."],
  },
];

const EMERGENCY_TIPS = [
  { icon: "📱", title: "Use Your Phone", tip: "Your phone is your first line of defense. Speed-dial emergency contacts and have SOS ready." },
  { icon: "🗣️", title: "Shout & Draw Attention", tip: "Yell 'FIRE!' rather than 'Help!' — it draws faster crowd response in public places." },
  { icon: "🏃", title: "Run Don't Fight", tip: "Your primary goal is escape, not winning a fight. Create distance and run toward people." },
  { icon: "🎯", title: "Target Vulnerable Areas", tip: "Eyes, nose, throat, groin, and knees — these require minimal force to be effective." },
];

export default function SelfDefensePage() {
  const [selected, setSelected] = useState<(typeof TUTORIALS)[0] | null>(null);

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="font-cormorant text-3xl font-light text-white">Self Defense <em className="gradient-text">Learning Hub</em></h1>
        <p className="text-white/50 text-sm mt-1">Expert-approved techniques and safety tips. Knowledge is your best weapon.</p>
      </div>

      {/* Emergency quick tips */}
      <div className="glass-card p-5">
        <h3 className="font-syne font-semibold text-white mb-4">⚡ Emergency Quick Guide</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {EMERGENCY_TIPS.map((tip) => (
            <div key={tip.title} className="p-4 rounded-xl bg-white/4 border border-white/8 hover:border-purple-500/20 transition-all">
              <div className="text-2xl mb-2">{tip.icon}</div>
              <p className="text-sm font-semibold text-white mb-1">{tip.title}</p>
              <p className="text-xs text-white/40 leading-relaxed">{tip.tip}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Tutorials grid */}
      <div>
        <h3 className="font-syne font-semibold text-white mb-4">Video Tutorials</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {TUTORIALS.map((t, i) => (
            <motion.div key={t.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
              onClick={() => setSelected(t)}
              className={`glass-card p-5 cursor-pointer bg-gradient-to-br ${t.color} border ${t.border} hover:-translate-y-1 hover:shadow-lg transition-all group`}>
              <div className="flex items-start justify-between mb-3">
                <span className="text-3xl">{t.icon}</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${t.level === "Beginner" ? "bg-green-500/20 text-green-400" : t.level === "Intermediate" ? "bg-amber-500/20 text-amber-400" : "bg-purple-500/20 text-purple-400"}`}>
                  {t.level}
                </span>
              </div>
              <h3 className="font-syne font-bold text-white mb-1">{t.title}</h3>
              <p className="text-xs text-white/40 mb-4">⏱️ {t.duration} · {t.steps.length} steps</p>
              <div className="flex items-center gap-2 text-xs text-purple-300 group-hover:gap-3 transition-all">
                <span>▶ View Tutorial</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Disclaimer */}
      <div className="glass-card p-4 border border-amber-500/15 bg-amber-500/5">
        <p className="text-xs text-amber-400/80 leading-relaxed">
          ⚠️ <strong>Important:</strong> These techniques are for emergency self-defense situations only. The best strategy is always to avoid dangerous situations, trust your instincts, and escape when possible. Consider enrolling in in-person self-defense classes for hands-on practice.
        </p>
      </div>

      {/* Tutorial detail modal */}
      <AnimatePresence>
        {selected && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.94, opacity: 0 }}
              className="glass-card p-7 w-full max-w-lg">
              <div className="flex items-start justify-between mb-5">
                <div className="flex items-center gap-3">
                  <span className="text-4xl">{selected.icon}</span>
                  <div>
                    <h3 className="font-syne font-bold text-white text-lg">{selected.title}</h3>
                    <p className="text-xs text-white/40">{selected.level} · {selected.duration}</p>
                  </div>
                </div>
                <button onClick={() => setSelected(null)} className="text-white/40 hover:text-white transition-all">✕</button>
              </div>

              {/* Video placeholder */}
              <div className="rounded-xl bg-black/40 border border-white/10 h-40 flex items-center justify-center mb-5">
                <div className="text-center">
                  <div className="w-12 h-12 rounded-full bg-purple-500/30 border border-purple-500/40 flex items-center justify-center text-xl mx-auto mb-2 cursor-pointer hover:bg-purple-500/50 transition-all">▶</div>
                  <p className="text-xs text-white/30">Video tutorial available with premium plan</p>
                </div>
              </div>

              <h4 className="font-syne font-semibold text-white mb-3 text-sm">Step-by-Step Guide</h4>
              <div className="space-y-3">
                {selected.steps.map((step, i) => (
                  <div key={i} className="flex gap-3 items-start">
                    <span className="w-6 h-6 rounded-full bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-xs font-bold text-purple-300 flex-shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <p className="text-sm text-white/70 leading-relaxed">{step}</p>
                  </div>
                ))}
              </div>

              <button onClick={() => setSelected(null)} className="w-full gradient-btn py-3 rounded-xl font-semibold text-sm mt-5">
                Got It! ✓
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
