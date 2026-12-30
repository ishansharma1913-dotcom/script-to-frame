"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { Clapperboard, BarChart3, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Overview" },
  { href: "/studio", label: "Studio", icon: Clapperboard },
  { href: "/dashboard", label: "Dashboard", icon: BarChart3 },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 w-full px-4 pt-4 md:px-8">
      <nav className="mx-auto flex max-w-6xl items-center justify-between rounded-full border border-[#f4eee3]/10 bg-[#151310]/80 px-4 py-2.5 backdrop-blur-xl shadow-[0_12px_40px_rgba(0,0,0,0.45)] md:px-6">
        <Link href="/" className="group flex items-center gap-2.5">
          <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#8b5cf6] to-[#6366f1] text-[#f4eee3] shadow-[0_0_20px_rgba(139,92,246,0.45)] transition-transform duration-300 group-hover:scale-105">
            <Sparkles className="h-4 w-4" />
          </span>
          <div className="flex flex-col leading-none">
            <span className="font-editorial text-xl tracking-tight text-[#f4eee3]">
              Frame Atelier
            </span>
            <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-[#a89f91]">
              Free Studio
            </span>
          </div>
        </Link>

        <div className="hidden items-center gap-1 rounded-full border border-[#f4eee3]/8 bg-[#1d1a16]/70 p-1 sm:flex">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium tracking-wide transition-colors",
                  active ? "text-[#f4eee3]" : "text-[#a89f91] hover:text-[#f4eee3]"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="nav-pill"
                    transition={{ type: "spring", stiffness: 260, damping: 28 }}
                    className="absolute inset-0 rounded-full border border-[#a78bfa]/35 bg-gradient-to-r from-[#8b5cf6]/25 to-[#6366f1]/25"
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  {item.icon && <item.icon className="h-3.5 w-3.5" />}
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>

        <Link
          href="/studio"
          className="inline-flex items-center gap-2 rounded-full border border-[#a78bfa]/40 bg-gradient-to-r from-[#8b5cf6] to-[#6366f1] px-4 py-2 text-xs font-semibold tracking-wide text-white shadow-[0_0_24px_rgba(139,92,246,0.35)] transition-all duration-300 hover:brightness-110 hover:shadow-[0_0_32px_rgba(139,92,246,0.5)]"
        >
          Open Studio
        </Link>
      </nav>
    </header>
  );
}
