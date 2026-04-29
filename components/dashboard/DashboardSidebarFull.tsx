// components/dashboard/DashboardSidebarFull.tsx
// This is the COMPLETE sidebar — replace DashboardSidebar.tsx with this content
"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";

const NAV_GROUPS = [
  {
    label: "Safety",
    items: [
      { href: "/dashboard", label: "Overview", icon: "🏠", exact: true },
      { href: "/dashboard/sos", label: "SOS Center", icon: "🚨" },
      { href: "/dashboard/tracking", label: "Safe Tracking", icon: "🗺️" },
      { href: "/dashboard/heatmap", label: "Safety Heatmap", icon: "🔥" },
      { href: "/dashboard/selfdefense", label: "Self Defense", icon: "🥋" },
      { href: "/dashboard/reporting", label: "Report Incident", icon: "⚠️" },
    ],
  },
  {
    label: "Travel & Rides",
    items: [
      { href: "/dashboard/rides", label: "Safe Rides", icon: "🚗" },
    ],
  },
  {
    label: "Wellness",
    items: [
      { href: "/dashboard/period", label: "Period Tracker", icon: "🌸" },
      { href: "/dashboard/store", label: "Hygiene Store", icon: "🛍️" },
    ],
  },
  {
    label: "Community",
    items: [
      { href: "/dashboard/community", label: "Sisterhood Forum", icon: "👭" },
      { href: "/dashboard/ai", label: "AI Assistant", icon: "🤖" },
    ],
  },
  {
    label: "Account",
    items: [
      { href: "/dashboard/profile", label: "My Profile", icon: "👤" },
    ],
  },
];

const ADMIN_ITEM = { href: "/dashboard/admin", label: "Admin Panel", icon: "⚙️" };

interface Props { role: string }

export function DashboardSidebarFull({ role }: Props) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  function isActive(href: string, exact?: boolean) {
    return exact ? pathname === href : pathname === href || pathname.startsWith(href + "/");
  }

  const sidebar = (
    <aside className="h-full flex flex-col bg-[#0d0d26] border-r border-white/8 w-64">
      <div className="p-5 border-b border-white/8 flex-shrink-0">
        <Link href="/" className="font-syne font-black text-xl gradient-text">SheCare</Link>
        <p className="text-[10px] text-white/20 mt-0.5">Women Safety Platform</p>
      </div>

      <nav className="flex-1 overflow-y-auto py-3">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="mb-1">
            <p className="px-4 py-1 text-[10px] font-bold text-white/20 uppercase tracking-widest">{group.label}</p>
            {group.items.map((item) => {
              const active = isActive(item.href, (item as any).exact);
              return (
                <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)}
                  className={cn("flex items-center gap-3 mx-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
                    active ? "bg-purple-500/15 text-purple-300 border-l-2 border-purple-500 pl-[10px]" : "text-white/40 hover:text-white/80 hover:bg-white/5")}>
                  <span className="text-base w-5 text-center">{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        ))}

        {role === "ADMIN" && (
          <div className="mb-1">
            <p className="px-4 py-1 text-[10px] font-bold text-white/20 uppercase tracking-widest">Admin</p>
            <Link href={ADMIN_ITEM.href} onClick={() => setMobileOpen(false)}
              className={cn("flex items-center gap-3 mx-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
                isActive(ADMIN_ITEM.href) ? "bg-purple-500/15 text-purple-300 border-l-2 border-purple-500 pl-[10px]" : "text-white/40 hover:text-white/80 hover:bg-white/5")}>
              <span className="text-base w-5 text-center">{ADMIN_ITEM.icon}</span>
              <span>{ADMIN_ITEM.label}</span>
            </Link>
          </div>
        )}
      </nav>

      <div className="p-3 border-t border-white/8 flex-shrink-0 space-y-2">
        <div className="p-3 rounded-xl bg-purple-500/8 border border-purple-500/15">
          <div className="flex items-center gap-2 mb-1">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            <span className="text-xs font-semibold text-purple-300">Safety Mode Active</span>
          </div>
          <p className="text-[10px] text-white/25">All systems operational</p>
        </div>
        <button onClick={() => signOut({ callbackUrl: "/" })}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium w-full text-white/30 hover:text-red-400 hover:bg-red-500/8 transition-all">
          <span>🚪</span><span>Sign Out</span>
        </button>
      </div>
    </aside>
  );

  return (
    <>
      <button className="lg:hidden fixed top-4 left-4 z-[60] w-10 h-10 glass-card flex items-center justify-center text-white text-lg"
        onClick={() => setMobileOpen(!mobileOpen)}>
        {mobileOpen ? "✕" : "☰"}
      </button>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          {sidebar}
          <div className="flex-1 bg-black/60" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      <div className="hidden lg:block fixed left-0 top-0 h-screen z-40">{sidebar}</div>
    </>
  );
}
