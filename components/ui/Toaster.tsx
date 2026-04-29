// components/ui/Toaster.tsx
"use client";
import { useState, useEffect } from "react";

type Toast = { id: string; message: string; type: "success" | "error" | "info" };
let toastFn: (msg: string, type?: Toast["type"]) => void = () => {};

export function toast(message: string, type: Toast["type"] = "info") {
  toastFn(message, type);
}

export function Toaster() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    toastFn = (message, type = "info") => {
      const id = Math.random().toString(36).slice(2);
      setToasts((t) => [...t, { id, message, type }]);
      setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
    };
  }, []);

  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[999] flex flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium shadow-2xl backdrop-blur-xl border transition-all ${
            t.type === "success" ? "bg-green-900/80 border-green-500/30 text-green-300" :
            t.type === "error" ? "bg-red-900/80 border-red-500/30 text-red-300" :
            "bg-navy-3/90 border-white/10 text-white"
          }`}
        >
          {t.type === "success" ? "✓" : t.type === "error" ? "✕" : "ℹ"} {t.message}
        </div>
      ))}
    </div>
  );
}
