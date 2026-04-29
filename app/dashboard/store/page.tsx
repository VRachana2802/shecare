// app/dashboard/store/page.tsx
"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useCartStore } from "@/lib/store";
import { formatCurrency } from "@/lib/utils";

const CATEGORIES = ["all", "Sanitary Pads", "Period Kits", "Menstrual Cup", "Hygiene", "Pain Relief", "Safety"];

export default function StorePage() {
  const [products, setProducts] = useState<any[]>([]);
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const { addItem, items, itemCount } = useCartStore();

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (category !== "all") params.set("category", category);
    if (search) params.set("search", search);
    fetch(`/api/products?${params}`)
      .then((r) => r.json())
      .then((d) => { if (d.success) setProducts(d.data); })
      .finally(() => setLoading(false));
  }, [category, search]);

  function isInCart(id: string) { return items.some((i) => i.productId === id); }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-cormorant text-3xl font-light text-white">Hygiene <em className="gradient-text">Care Store</em></h1>
          <p className="text-white/50 text-sm mt-1">Premium women's health & hygiene products delivered to your door.</p>
        </div>
        <a href="/dashboard/store/cart" className="relative flex items-center gap-2 px-4 py-2 rounded-xl glass-card hover:border-purple-500/40 transition-all text-sm font-semibold text-white">
          🛍️ Cart
          {itemCount() > 0 && (
            <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-pink-500 text-white text-[10px] font-bold flex items-center justify-center">
              {itemCount()}
            </span>
          )}
        </a>
      </div>

      {/* Search + Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="🔍  Search products…"
          className="flex-1 px-4 py-2.5 rounded-xl bg-white/4 border border-white/10 text-white text-sm placeholder-white/20 outline-none focus:border-purple-500/50 transition-all"
        />
        <div className="flex gap-2 flex-wrap">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${category === cat ? "bg-purple-500 text-white" : "bg-white/5 text-white/50 border border-white/10 hover:text-white"}`}
            >
              {cat === "all" ? "All" : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Products Grid */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="glass-card p-4 h-64 shimmer" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-16 text-white/30">No products found</div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {products.map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className="glass-card overflow-hidden group hover:border-purple-500/30 transition-all"
            >
              <div className="h-36 bg-gradient-to-br from-purple-900/40 to-pink-900/30 flex items-center justify-center text-4xl relative">
                {p.category === "Sanitary Pads" ? "🌸" : p.category === "Menstrual Cup" ? "♻️" : p.category === "Safety" ? "🛡️" : p.category === "Pain Relief" ? "💊" : "🧴"}
                {p.isFeatured && (
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-pink-500/80 text-white text-[10px] font-bold">Featured</span>
                )}
              </div>
              <div className="p-4">
                <p className="text-[10px] text-purple-300/70 font-semibold uppercase tracking-widest mb-1">{p.category}</p>
                <h3 className="font-syne font-semibold text-sm text-white leading-tight mb-2 line-clamp-2">{p.name}</h3>
                <div className="flex items-center gap-2 mb-3">
                  <span className="font-bold text-white">₹{p.price}</span>
                  {p.mrp && p.mrp > p.price && (
                    <span className="text-xs text-white/30 line-through">₹{p.mrp}</span>
                  )}
                  {p.mrp && p.mrp > p.price && (
                    <span className="text-xs text-green-400 font-semibold">{Math.round((1 - p.price / p.mrp) * 100)}% off</span>
                  )}
                </div>
                <button
                  onClick={() => addItem({ productId: p.id, name: p.name, price: p.price, image: p.images?.[0] })}
                  disabled={isInCart(p.id)}
                  className={`w-full py-2 rounded-lg text-xs font-semibold transition-all ${isInCart(p.id) ? "bg-green-500/20 text-green-400 border border-green-500/20 cursor-default" : "gradient-btn"}`}
                >
                  {isInCart(p.id) ? "✓ Added" : "Add to Cart"}
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
