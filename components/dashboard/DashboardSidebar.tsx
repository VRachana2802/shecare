// components/dashboard/DashboardSidebar.tsx
"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Overview", icon: "🏠" },
  { href: "/dashboard/sos", label: "SOS Center", icon: "🚨" },
  { href: "/dashboard/tracking", label: "Safe Tracking", icon: "🗺️" },
  { href: "/dashboard/rides", label: "Safe Rides", icon: "🚗" },
  { href: "/dashboard/store", label: "Hygiene Store", icon: "🛍️" },
  { href: "/dashboard/period", label: "Period Tracker", icon: "🌸" },
  { href: "/dashboard/community", label: "Community", icon: "👭" },
  { href: "/dashboard/reporting", label: "Report Incident", icon: "⚠️" },
  { href: "/dashboard/ai", label: "AI Assistant", icon: "🤖" },
  { href: "/dashboard/profile", label: "My Profile", icon: "👤" },
];

const adminItems = [
  { href: "/dashboard/admin", label: "Admin Panel", icon: "⚙️" },
];

interface Props {
  role: string;
}

export function DashboardSidebar({ role }: Props) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  const items = role === "ADMIN" ? [...navItems, ...adminItems] : navItems;

  return (
    <>
      {/* Mobile overlay toggle */}
      <button
        className="lg:hidden fixed top-4 left-4 z-50 w-10 h-10 glass-card flex items-center justify-center"
        onClick={() => setCollapsed(!collapsed)}
      >
        ☰
      </button>

      <aside className={cn(
        "fixed left-0 top-0 h-full z-40 flex flex-col transition-all duration-300",
        "bg-navy-3 border-r border-white/8 backdrop-blur-xl",
        collapsed ? "-translate-x-full lg:translate-x-0 lg:w-16" : "w-64",
        "lg:translate-x-0"
      )}>
        {/* Logo */}
        <div className="p-5 border-b border-white/8">
          <Link href="/" className={cn("font-syne font-black gradient-text", collapsed ? "text-lg hidden lg:block" : "text-xl")}>
            {collapsed ? "S" : "SheCare"}
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {items.map((item) => {
            const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
                  active
                    ? "bg-purple-500/15 text-purple-300 border-l-2 border-purple-500"
                    : "text-white/40 hover:text-white/80 hover:bg-white/5"
                )}
              >
                <span className="text-base">{item.icon}</span>
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Safety Mode Toggle */}
        <div className="p-3 border-t border-white/8">
          <div className={cn("p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 mb-3", collapsed && "hidden")}>
            <div className="text-xs text-purple-300 font-semibold">🛡️ Safety Mode</div>
            <div className="text-xs text-white/60 mt-1">Active · All systems normal</div>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium w-full",
              "text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-all"
            )}
          >
            <span>🚪</span>
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
