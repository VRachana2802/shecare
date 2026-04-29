// app/dashboard/community/page.tsx
"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getRelativeTime } from "@/lib/utils";

const CATEGORIES = ["all", "Safety", "Wellness", "Advice", "Empowerment", "Travel", "Support"];

export default function CommunityPage() {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("all");
  const [showNewPost, setShowNewPost] = useState(false);
  const [form, setForm] = useState({ title: "", content: "", category: "Support", isAnonymous: false });

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (category !== "all") params.set("category", category);
    fetch(`/api/forum?${params}`)
      .then((r) => r.json())
      .then((d) => { if (d.success) setPosts(d.data); })
      .finally(() => setLoading(false));
  }, [category]);

  async function createPost() {
    if (!form.title.trim() || !form.content.trim()) return;
    const res = await fetch("/api/forum", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const d = await res.json();
    if (d.success) { setShowNewPost(false); setForm({ title: "", content: "", category: "Support", isAnonymous: false }); window.location.reload(); }
  }

  const catColors: Record<string, string> = {
    Safety: "text-red-400 bg-red-500/10 border-red-500/20",
    Wellness: "text-green-400 bg-green-500/10 border-green-500/20",
    Advice: "text-blue-400 bg-blue-500/10 border-blue-500/20",
    Empowerment: "text-purple-400 bg-purple-500/10 border-purple-500/20",
    Travel: "text-amber-400 bg-amber-500/10 border-amber-500/20",
    Support: "text-pink-400 bg-pink-500/10 border-pink-500/20",
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-cormorant text-3xl font-light text-white">Sisterhood <em className="gradient-text">Community</em></h1>
          <p className="text-white/50 text-sm mt-1">A safe, moderated space for women to share, support, and uplift each other.</p>
        </div>
        <button onClick={() => setShowNewPost(true)} className="gradient-btn px-5 py-2.5 rounded-xl text-sm font-semibold">
          + Share Your Story
        </button>
      </div>

      {/* Category Filter */}
      <div className="flex gap-2 flex-wrap">
        {CATEGORIES.map((cat) => (
          <button key={cat} onClick={() => setCategory(cat)} className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${category === cat ? "bg-purple-500 text-white" : "bg-white/5 text-white/50 border border-white/10 hover:text-white"}`}>
            {cat}
          </button>
        ))}
      </div>

      {/* Posts */}
      {loading ? (
        <div className="space-y-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="glass-card p-5 h-28 shimmer" />)}</div>
      ) : posts.length === 0 ? (
        <div className="text-center py-16 text-white/30">
          <div className="text-4xl mb-3">👭</div>
          <p>No posts yet. Be the first to share!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post, i) => (
            <motion.div key={post.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="glass-card p-5 hover:border-purple-500/25 transition-all cursor-pointer group">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-2">
                  {post.isPinned && <span className="text-xs text-amber-400">📌</span>}
                  <span className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold ${catColors[post.category] || "text-white/40 bg-white/5 border-white/10"}`}>{post.category}</span>
                </div>
                <span className="text-xs text-white/30 flex-shrink-0">{getRelativeTime(post.createdAt)}</span>
              </div>
              <h3 className="font-syne font-semibold text-white mb-2 group-hover:text-purple-300 transition-all">{post.title}</h3>
              <p className="text-sm text-white/50 line-clamp-2 leading-relaxed">{post.content}</p>
              <div className="flex items-center gap-4 mt-4 pt-3 border-t border-white/8">
                <div className="flex items-center gap-2">
                  {post.authorImage ? (
                    <img src={post.authorImage} alt="" className="w-5 h-5 rounded-full object-cover" />
                  ) : (
                    <div className="w-5 h-5 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-[8px] font-bold text-white">
                      {post.authorName?.[0] || "A"}
                    </div>
                  )}
                  <span className="text-xs text-white/40">{post.authorName || "Anonymous Sister"}</span>
                </div>
                <span className="text-xs text-white/30">💬 {post.commentCount || 0} replies</span>
                <span className="text-xs text-white/30">❤️ {post.likesCount || 0}</span>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* New Post Modal */}
      <AnimatePresence>
        {showNewPost && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="glass-card p-6 w-full max-w-lg space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-syne font-bold text-white">Share Your Story</h3>
                <button onClick={() => setShowNewPost(false)} className="text-white/40 hover:text-white">✕</button>
              </div>

              <div>
                <label className="block text-xs text-white/40 uppercase tracking-widest mb-1.5">Title</label>
                <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="What do you want to share?" className="w-full px-4 py-3 rounded-xl bg-white/4 border border-white/10 text-white text-sm placeholder-white/20 outline-none focus:border-purple-500/50" />
              </div>

              <div>
                <label className="block text-xs text-white/40 uppercase tracking-widest mb-1.5">Your Message</label>
                <textarea value={form.content} onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))} rows={5} placeholder="Share your experience, ask for advice, or offer support…" className="w-full px-4 py-3 rounded-xl bg-white/4 border border-white/10 text-white text-sm placeholder-white/20 outline-none focus:border-purple-500/50 resize-none" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-white/40 uppercase tracking-widest mb-1.5">Category</label>
                  <select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl bg-white/4 border border-white/10 text-white text-sm outline-none focus:border-purple-500/50">
                    {CATEGORIES.filter((c) => c !== "all").map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="flex items-end">
                  <label className="flex items-center gap-2 cursor-pointer p-3 rounded-xl bg-white/4 border border-white/10 w-full">
                    <input type="checkbox" checked={form.isAnonymous} onChange={(e) => setForm((f) => ({ ...f, isAnonymous: e.target.checked }))} className="accent-purple-500" />
                    <span className="text-sm text-white/60">Post anonymously</span>
                  </label>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button onClick={() => setShowNewPost(false)} className="flex-1 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white/60 hover:text-white transition-all">Cancel</button>
                <button onClick={createPost} disabled={!form.title.trim() || !form.content.trim()} className="flex-1 gradient-btn py-2.5 rounded-xl text-sm font-semibold disabled:opacity-50">Post →</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
