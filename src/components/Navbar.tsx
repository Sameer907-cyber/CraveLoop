"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  Flame,
  Home,
  MapPin,
  MessageCircleHeart,
  Search,
  ShoppingBag,
  User,
} from "lucide-react";
import { CraveLoopLogo } from "@/components/CraveLoopLogo";
import { useCart } from "@/context/CartContext";
import { useApp } from "@/context/AppContext";
import { DEMO_LOCATIONS } from "@/data/restaurants";

const DESKTOP_LINKS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/discover", label: "Discover", icon: Flame },
  { href: "/chat", label: "Crave Together", icon: MessageCircleHeart },
  { href: "/cart", label: "Cart", icon: ShoppingBag },
  { href: "/profile", label: "Profile", icon: User },
];

export function Navbar() {
  const pathname = usePathname();
  const { totalCount, lastAddedTick } = useCart();
  const { userProfile, updateProfile, showToast } = useApp();
  const [locOpen, setLocOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setLocOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/[0.07] bg-[#07070A]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-3 sm:gap-5">
          <Link
            href="/"
            aria-label="CraveLoop Home"
            className="transition-transform active:scale-95"
          >
            <CraveLoopLogo />
          </Link>

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setLocOpen((o) => !o)}
              aria-label="Change delivery location"
              className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-[#FF5200]/50 hover:bg-white/[0.08]"
            >
              <MapPin className="h-3.5 w-3.5 text-[#FF5200]" />
              <span className="max-w-[115px] truncate sm:max-w-[175px]">
                {userProfile.location}
              </span>
              <ChevronDown
                className={`h-3 w-3 text-zinc-400 transition-transform ${
                  locOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <AnimatePresence>
              {locOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.96 }}
                  transition={{ duration: 0.16 }}
                  className="absolute left-0 mt-2 w-64 rounded-2xl border border-white/10 bg-[#121218]/95 p-2 shadow-2xl backdrop-blur-xl"
                >
                  <p className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Demo Delivery Zones
                  </p>
                  {DEMO_LOCATIONS.map((loc) => {
                    const active = loc === userProfile.location;
                    return (
                      <button
                        key={loc}
                        type="button"
                        onClick={() => {
                          updateProfile({ location: loc });
                          setLocOpen(false);
                          showToast({
                            message: `Location set to ${loc}`,
                            variant: "info",
                          });
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs transition ${
                          active
                            ? "bg-[#FF5200]/15 text-[#FF8A4C] font-semibold"
                            : "text-zinc-300 hover:bg-white/[0.06]"
                        }`}
                      >
                        <span>{loc}</span>
                        {active && (
                          <span className="h-1.5 w-1.5 rounded-full bg-[#FF5200]" />
                        )}
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 rounded-full border border-white/[0.07] bg-white/[0.03] p-1 md:flex"
        >
          {DESKTOP_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                  active ? "text-white" : "text-zinc-400 hover:text-zinc-100"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="desktopNavPill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-[#FF5200] to-[#FF7A00] shadow-[0_0_20px_rgba(255,82,0,0.4)]"
                  />
                )}
                <Icon className="relative z-10 h-4 w-4" />
                <span className="relative z-10">{item.label}</span>
                {item.href === "/cart" && totalCount > 0 && (
                  <span
                    className={`relative z-10 ml-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 font-mono-num text-[10px] font-bold ${
                      active
                        ? "bg-black/30 text-white"
                        : "bg-[#FF5200] text-white"
                    }`}
                  >
                    {totalCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right utility actions */}
        <div className="flex items-center gap-2">
          <Link
            href="/search"
            aria-label="Search cravings"
            className={`flex h-9 w-9 items-center justify-center rounded-full border transition active:scale-95 ${
              pathname.startsWith("/search")
                ? "border-[#FF5200] bg-[#FF5200]/15 text-[#FF7A00]"
                : "border-white/10 bg-white/[0.04] text-zinc-200 hover:border-white/25 hover:bg-white/[0.08]"
            }`}
          >
            <Search className="h-4 w-4" />
          </Link>

          <Link
            href="/cart"
            aria-label={`View cart (${totalCount} items)`}
            className="relative flex h-9 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-3 text-sm font-semibold text-white transition hover:border-[#FF5200]/60 hover:bg-[#FF5200]/15 active:scale-95"
          >
            <ShoppingBag className="h-4 w-4 text-[#FF5200]" />
            <span className="hidden sm:inline">Cart</span>
            <motion.span
              key={lastAddedTick}
              initial={{ scale: 1.45 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 500, damping: 20 }}
              className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#FF5200] px-1.5 font-mono-num text-[11px] font-bold text-white"
            >
              {totalCount}
            </motion.span>
          </Link>

          <Link
            href="/profile"
            aria-label="User Profile"
            className="hidden h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#FF5200] to-[#FFB800] text-xs font-bold text-black shadow-md transition hover:brightness-110 active:scale-95 sm:flex"
          >
            {userProfile.name
              .split(" ")
              .map((w) => w[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()}
          </Link>
        </div>
      </div>
    </header>
  );
}
