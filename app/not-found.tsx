// app/not-found.tsx
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-navy flex flex-col items-center justify-center gap-6 p-6">
      <div className="text-6xl">🌸</div>
      <div className="text-center">
        <h1 className="font-cormorant text-6xl font-light text-white mb-2">404</h1>
        <p className="font-syne font-semibold text-white/60 text-lg">Page not found</p>
        <p className="text-white/30 text-sm mt-2 max-w-sm">The page you&apos;re looking for doesn&apos;t exist or has been moved.</p>
      </div>
      <div className="flex gap-3">
        <Link href="/" className="gradient-btn px-6 py-3 rounded-xl font-semibold text-sm">Go Home</Link>
        <Link href="/dashboard" className="glass-card px-6 py-3 rounded-xl text-sm text-white/60 hover:text-white transition-all">Dashboard</Link>
      </div>
    </div>
  );
}
