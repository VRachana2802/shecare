// app/dashboard/store/cart/page.tsx
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useCartStore } from "@/lib/store";
import { formatCurrency } from "@/lib/utils";

export default function CartPage() {
  const { items, removeItem, updateQuantity, total, clearCart } = useCartStore();
  const router = useRouter();
  const [step, setStep] = useState<"cart" | "checkout" | "processing">("cart");
  const [form, setForm] = useState({ address: "", city: "", pincode: "", phone: "" });
  const [gateway, setGateway] = useState<"razorpay" | "stripe">("razorpay");
  const [error, setError] = useState("");

  async function placeOrder() {
    if (!form.address || !form.city || !form.pincode || !form.phone) {
      setError("Please fill all delivery details"); return;
    }
    setStep("processing");
    try {
      const orderRes = await fetch("/api/orders/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
          ...form,
        }),
      });
      const orderData = await orderRes.json();
      if (!orderData.success) { setError(orderData.error); setStep("checkout"); return; }

      const payRes = await fetch("/api/payment/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: orderData.data.orderId, gateway }),
      });
      const payData = await payRes.json();
      if (!payData.success) { setError(payData.error); setStep("checkout"); return; }

      if (gateway === "stripe" && payData.data.url) {
        window.location.href = payData.data.url;
      } else if (gateway === "razorpay" && payData.data.razorpayOrderId) {
        // Load Razorpay script
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = () => {
          const rzp = new (window as any).Razorpay({
            key: payData.data.keyId,
            amount: payData.data.amount,
            currency: payData.data.currency,
            order_id: payData.data.razorpayOrderId,
            name: "SheCare",
            description: "Women's Care Products",
            theme: { color: "#7c3aed" },
            handler: () => {
              clearCart();
              router.push(`/dashboard/store/orders?success=true`);
            },
          });
          rzp.open();
        };
        document.body.appendChild(script);
      }
    } catch (e: any) {
      setError(e.message);
      setStep("checkout");
    }
  }

  if (items.length === 0 && step !== "processing") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="text-6xl">🛍️</div>
        <h2 className="font-cormorant text-2xl text-white font-light">Your cart is empty</h2>
        <p className="text-white/40 text-sm">Add some products from the store</p>
        <a href="/dashboard/store" className="gradient-btn px-6 py-2.5 rounded-full text-sm font-semibold">Browse Store →</a>
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="font-cormorant text-3xl font-light text-white">
        {step === "cart" ? <><em className="gradient-text">Your</em> Cart</> : <><em className="gradient-text">Delivery</em> Details</>}
      </h1>

      {step === "cart" && (
        <>
          <div className="glass-card divide-y divide-white/8">
            <AnimatePresence>
              {items.map((item) => (
                <motion.div key={item.productId} exit={{ opacity: 0, height: 0 }} className="flex items-center gap-4 p-4">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-purple-900/50 to-pink-900/30 flex items-center justify-center text-2xl flex-shrink-0">🌸</div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-white truncate">{item.name}</p>
                    <p className="text-sm text-purple-300">₹{item.price}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => updateQuantity(item.productId, item.quantity - 1)} className="w-7 h-7 rounded-lg bg-white/8 text-white hover:bg-white/15 transition-all flex items-center justify-center text-sm">−</button>
                    <span className="w-6 text-center text-sm font-semibold text-white">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.productId, item.quantity + 1)} className="w-7 h-7 rounded-lg bg-white/8 text-white hover:bg-white/15 transition-all flex items-center justify-center text-sm">+</button>
                  </div>
                  <p className="font-bold text-white w-16 text-right">₹{item.price * item.quantity}</p>
                  <button onClick={() => removeItem(item.productId)} className="text-white/30 hover:text-red-400 transition-all ml-2">✕</button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div className="glass-card p-5 flex items-center justify-between">
            <div>
              <p className="text-white/50 text-sm">Total ({items.reduce((s, i) => s + i.quantity, 0)} items)</p>
              <p className="font-syne font-black text-2xl text-white">₹{total().toFixed(2)}</p>
            </div>
            <button onClick={() => setStep("checkout")} className="gradient-btn px-6 py-3 rounded-xl font-semibold text-sm">
              Proceed to Checkout →
            </button>
          </div>
        </>
      )}

      {step === "checkout" && (
        <div className="glass-card p-6 space-y-4">
          <h3 className="font-syne font-semibold text-white">Delivery Address</h3>
          {error && <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{error}</div>}
          {[
            { label: "Full Address", key: "address", placeholder: "House no, Street, Area", textarea: true },
            { label: "City", key: "city", placeholder: "Chennai" },
            { label: "Pincode", key: "pincode", placeholder: "600001" },
            { label: "Phone", key: "phone", placeholder: "+91 98765 43210" },
          ].map((f) => (
            <div key={f.key}>
              <label className="block text-xs font-semibold text-white/40 uppercase tracking-widest mb-1.5">{f.label}</label>
              {f.textarea ? (
                <textarea
                  value={(form as any)[f.key]}
                  onChange={(e) => setForm((p) => ({ ...p, [f.key]: e.target.value }))}
                  placeholder={f.placeholder}
                  rows={2}
                  className="w-full px-4 py-3 rounded-xl bg-white/4 border border-white/10 text-white text-sm placeholder-white/20 outline-none focus:border-purple-500/50 resize-none transition-all"
                />
              ) : (
                <input
                  value={(form as any)[f.key]}
                  onChange={(e) => setForm((p) => ({ ...p, [f.key]: e.target.value }))}
                  placeholder={f.placeholder}
                  className="w-full px-4 py-3 rounded-xl bg-white/4 border border-white/10 text-white text-sm placeholder-white/20 outline-none focus:border-purple-500/50 transition-all"
                />
              )}
            </div>
          ))}

          <div>
            <label className="block text-xs font-semibold text-white/40 uppercase tracking-widest mb-2">Payment Method</label>
            <div className="grid grid-cols-2 gap-3">
              {(["razorpay", "stripe"] as const).map((g) => (
                <button key={g} onClick={() => setGateway(g)} className={`flex items-center gap-2 p-3 rounded-xl border text-sm font-semibold transition-all ${gateway === g ? "bg-purple-500/20 border-purple-500/50 text-purple-300" : "bg-white/4 border-white/10 text-white/50"}`}>
                  <span>{g === "razorpay" ? "💳" : "💰"}</span>
                  {g === "razorpay" ? "Razorpay (India)" : "Stripe (Cards)"}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-white/8">
            <p className="font-syne font-black text-xl text-white">₹{total().toFixed(2)}</p>
            <div className="flex gap-3">
              <button onClick={() => setStep("cart")} className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white/60 hover:text-white transition-all">← Back</button>
              <button onClick={placeOrder} className="gradient-btn px-6 py-2.5 rounded-xl font-semibold text-sm">Pay Now →</button>
            </div>
          </div>
        </div>
      )}

      {step === "processing" && (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <div className="w-12 h-12 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
          <p className="text-white/60 text-sm">Processing your order…</p>
        </div>
      )}
    </div>
  );
}
