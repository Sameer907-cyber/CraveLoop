"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  Flame,
  Home,
  MessageCircleHeart,
  ShoppingBag,
  User,
} from "lucide-react";
import { useCart } from "@/context/CartContext";

const MOBILE_TABS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/discover", label: "Discover", icon: Flame },
  { href: "/chat", label: "Together", icon: MessageCircleHeart },
  { href: "/cart", label: "Cart", icon: ShoppingBag },
  { href: "/profile", label: "Profile", icon: User },
];

export function BottomNav() {
  const pathname = usePathname();
  const { totalCount } = useCart();

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed bottom-0 inset-x-0 z-40 border-t border-white/[0.08] bg-[#09090D]/90 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5 backdrop-blur-2xl md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
        {MOBILE_TABS.map((tab) => {
          const active =
            tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`relative flex flex-col items-center justify-center gap-0.5 rounded-2xl py-2 text-[11px] font-medium transition active:scale-95 ${
                active ? "text-white" : "text-zinc-400"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="mobileTabGlow"
                  transition={{ type: "spring", stiffness: 450, damping: 32 }}
                  className="absolute inset-x-2 inset-y-0.5 rounded-2xl bg-[#FF5200]/18 border border-[#FF5200]/35"
                />
              )}
              <span className="relative z-10">
                <Icon
                  className={`h-5 w-5 ${
                    active ? "text-[#FF5200]" : "text-zinc-400"
                  }`}
                />
                {tab.href === "/cart" && totalCount > 0 && (
                  <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#FF5200] px-1 font-mono-num text-[10px] font-bold text-white shadow">
                    {totalCount}
                  </span>
                )}
              </span>
              <span className="relative z-10">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
