"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Flame,
  HeartHandshake,
  MessageCircleHeart,
  Play,
  ShoppingBag,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import { ThreeDHero } from "@/components/ThreeDHero";
import { LandingInteractiveDemo } from "@/components/LandingInteractiveDemo";
import { TeamSection } from "@/components/TeamSection";
import { DISHES } from "@/data/dishes";
import { useApp } from "@/context/AppContext";
import { useCart } from "@/context/CartContext";
import { VegBadge } from "@/components/VegBadge";

const HIGHLIGHTS = [
  {
    step: "01",
    title: "Discover",
    desc: "Explore food through immersive short-form reels crafted to spark real cravings.",
    icon: Flame,
    accent: "from-[#FF5200]/25 to-transparent border-[#FF5200]/30",
    iconColor: "text-[#FF5200]",
  },
  {
    step: "02",
    title: "Swipe",
    desc: "Flick right to lock dishes straight into your cart, or left to tune your taste feed.",
    icon: Sparkles,
    accent: "from-[#FFB800]/25 to-transparent border-[#FFB800]/30",
    iconColor: "text-[#FFB800]",
  },
  {
    step: "03",
    title: "Connect",
    desc: "Drop food cards in chat, debate toppings with friends, and check out as one squad.",
    icon: Users,
    accent: "from-emerald-500/25 to-transparent border-emerald-500/30",
    iconColor: "text-emerald-400",
  },
];

const FEATURED_DISHES = [DISHES[0], DISHES[1], DISHES[3], DISHES[8]];

export default function HomePage() {
  const { openDishDetail, openShareModal, showToast } = useApp();
  const { addToCart } = useCart();

  return (
    <div className="relative overflow-hidden">
      {/* Ambient Background Radial Gradients */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute left-1/4 top-0 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-[#FF5200]/12 blur-[150px]" />
        <div className="absolute right-1/5 top-1/3 h-[420px] w-[420px] rounded-full bg-[#FFB800]/10 blur-[140px]" />
      </div>

      {/* HERO SECTION */}
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 md:pt-12 lg:pb-24">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#FF5200]/35 bg-[#FF5200]/10 px-3.5 py-1.5 text-xs font-semibold text-[#FF8A4C]">
              <Sparkles className="h-3.5 w-3.5 text-[#FFB800]" />
              Social-First Food Discovery Prototype
            </div>

            <h1 className="mt-5 font-display text-5xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-7xl">
              Crave<span className="text-[#FF5200]">Loop</span>
            </h1>

            <p className="mt-3 font-display text-2xl font-bold leading-snug text-zinc-100 sm:text-3xl">
              Don&apos;t search for food.{" "}
              <span className="bg-gradient-to-r from-[#FF5200] via-[#FF8A00] to-[#FFB800] bg-clip-text text-transparent">
                Scroll into cravings.
              </span>
            </p>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg">
              Discover dishes, share cravings, and order together. Your next
              favourite meal is just one swipe away.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/discover"
                className="group inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#FF5200] to-[#FF7A00] px-7 py-3.5 text-sm font-bold text-white shadow-[0_12px_36px_rgba(255,82,0,0.45)] transition hover:scale-[1.02] hover:brightness-110 active:scale-95 sm:text-base"
              >
                <span>Start Exploring</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>

              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-6 py-3.5 text-sm font-semibold text-zinc-100 backdrop-blur-md transition hover:border-white/30 hover:bg-white/[0.09] active:scale-95 sm:text-base"
              >
                <Play className="h-4 w-4 fill-white" />
                <span>How It Works</span>
              </a>
            </div>

            {/* Quick Social & Stats Strip */}
            <div className="mt-9 grid grid-cols-3 gap-4 border-t border-white/[0.08] pt-6 sm:max-w-lg">
              <div>
                <p className="font-mono-num text-xl font-extrabold text-white sm:text-2xl">
                  18+
                </p>
                <p className="text-xs text-zinc-400">Reels-style Dishes</p>
              </div>
              <div>
                <p className="font-mono-num text-xl font-extrabold text-[#FFB800] sm:text-2xl">
                  1-Swipe
                </p>
                <p className="text-xs text-zinc-400">Instant Cart Drop</p>
              </div>
              <div>
                <p className="font-mono-num text-xl font-extrabold text-emerald-400 sm:text-2xl">
                  Live
                </p>
                <p className="text-xs text-zinc-400">Squad Group Order</p>
              </div>
            </div>
          </motion.div>

          {/* 3D HERO STAGE */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="lg:col-span-6"
          >
            <ThreeDHero />
          </motion.div>
        </div>
      </section>

      {/* HOW IT WORKS + INTERACTIVE SWIPE DEMO */}
      <section
        id="how-it-works"
        className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20"
      >
        <div className="rounded-[2rem] border border-white/[0.08] bg-[#0D0D13]/90 p-6 sm:p-10 lg:p-12">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left: Interactive Swipe Widget */}
            <div className="lg:col-span-5">
              <div className="mb-4 text-center">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                  Live Swipe Playground
                </span>
              </div>
              <LandingInteractiveDemo />
            </div>

            {/* Right: 3 Feature Highlights */}
            <div className="lg:col-span-7">
              <p className="text-xs font-bold uppercase tracking-widest text-[#FF7A00]">
                How CraveLoop Works
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-white sm:text-4xl">
                Built for cravings, not endless restaurant lists.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
                No filters maze. No menu fatigue. Watch mouth-watering cards,
                swipe what hits, and decide with your friends in seconds.
              </p>

              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                {HIGHLIGHTS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <motion.div
                      key={item.title}
                      whileHover={{ y: -6, rotateX: 3, rotateY: -3 }}
                      transition={{ type: "spring", stiffness: 320, damping: 24 }}
                      className={`group rounded-3xl border bg-gradient-to-b ${item.accent} bg-[#13131B] p-5 shadow-xl`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-black/50 border border-white/10">
                          <Icon className={`h-5 w-5 ${item.iconColor}`} />
                        </span>
                        <span className="font-mono-num text-xs font-bold text-zinc-500">
                          {item.step}
                        </span>
                      </div>
                      <h3 className="mt-4 font-display text-lg font-bold text-white">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                        {item.desc}
                      </p>
                    </motion.div>
                  );
                })}
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/discover"
                  className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-bold text-black transition hover:bg-zinc-200 active:scale-95"
                >
                  Launch Discovery Feed
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/chat"
                  className="inline-flex items-center gap-2 rounded-2xl border border-white/12 bg-white/[0.04] px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/[0.09] active:scale-95"
                >
                  <MessageCircleHeart className="h-4 w-4 text-[#FFB800]" />
                  Try Crave Together
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TRENDING TONIGHT PREVIEW */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#FFB800]">
              Tonight&apos;s Top Cravings
            </p>
            <h2 className="mt-1 font-display text-3xl font-extrabold text-white">
              Tap any card to inspect or add
            </h2>
          </div>
          <Link
            href="/discover"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#FF7A00] hover:underline"
          >
            See all 18 dishes <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURED_DISHES.map((dish) => (
            <motion.div
              key={dish.id}
              whileHover={{ y: -6 }}
              transition={{ type: "spring", stiffness: 320, damping: 24 }}
              className="group flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#121218] transition hover:border-[#FF5200]/45"
            >
              <button
                type="button"
                onClick={() => openDishDetail(dish)}
                className="relative aspect-[4/3] w-full overflow-hidden text-left"
              >
                <img
                  src={dish.image}
                  alt={dish.name}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#121218] via-transparent to-black/25" />
                {dish.badge && (
                  <span className="absolute left-3 top-3 rounded-full bg-black/70 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#FFB800] backdrop-blur-md">
                    {dish.badge}
                  </span>
                )}
                <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-black/70 px-2 py-0.5 text-xs font-semibold text-emerald-300 backdrop-blur-md">
                  <Star className="h-3 w-3 fill-emerald-400 text-emerald-400" />
                  {dish.rating}
                </span>
              </button>

              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-center justify-between gap-2">
                  <VegBadge isVeg={dish.isVeg} />
                  <span className="text-[11px] text-zinc-400">
                    {dish.deliveryTime}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => openDishDetail(dish)}
                  className="mt-2 text-left"
                >
                  <h3 className="font-display text-base font-bold text-white group-hover:text-[#FF7A00] transition">
                    {dish.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    {dish.restaurantName}
                  </p>
                </button>

                <div className="mt-auto flex items-center justify-between pt-4">
                  <span className="font-mono-num text-base font-extrabold text-white">
                    ₹{dish.price}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openShareModal(dish)}
                      aria-label={`Share ${dish.name}`}
                      className="rounded-xl border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition hover:bg-white/10"
                    >
                      Share
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        addToCart(dish, 1);
                        showToast({
                          message: `Added ${dish.name}`,
                          variant: "success",
                          actionLabel: "Cart",
                          actionHref: "/cart",
                        });
                      }}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#FF5200] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#ff6820] active:scale-95"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      Add
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* SOCIAL CRAVE TOGETHER CTA BANNER */}
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6">
        <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#17121E] via-[#121218] to-[#1A100D] p-7 sm:p-10">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                <HeartHandshake className="h-3.5 w-3.5" />
                Crave Together · Live Group Cart
              </div>
              <h2 className="mt-3 font-display text-2xl font-extrabold text-white sm:text-3xl">
                Stop screenshotting menus in group chats.
              </h2>
              <p className="mt-2 text-sm text-zinc-400 sm:text-base">
                Drop interactive dish cards straight into Aarav, Riya &amp;
                Kabir&apos;s chat, vote with emoji reactions, and merge
                everyone&apos;s picks into one unified group order.
              </p>
            </div>
            <Link
              href="/chat"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-gradient-to-r from-[#FFB800] to-[#FF5200] px-6 py-3.5 text-sm font-extrabold text-black shadow-lg transition hover:brightness-110 active:scale-95"
            >
              Open Social Chat &amp; Group Order
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* TEAM SECTION */}
      <TeamSection />
    </div>
  );
}
