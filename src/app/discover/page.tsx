"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Flame,
  Heart,
  Layers,
  LayoutGrid,
  Share2,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Star,
} from "lucide-react";
import { CATEGORY_FILTERS } from "@/data/dishes";
import { CategoryFilter } from "@/types";
import { useApp } from "@/context/AppContext";
import { useCart } from "@/context/CartContext";
import {
  getPersonalizationInsights,
  getPersonalizedDishes,
} from "@/lib/personalization";
import { SwipeDeck } from "@/components/SwipeDeck";
import { VegBadge } from "@/components/VegBadge";

export default function DiscoverPage() {
  const {
    likedIds,
    savedIds,
    skippedIds,
    userProfile,
    updateProfile,
    toggleLike,
    openDishDetail,
    openShareModal,
    showToast,
  } = useApp();
  const { addToCart } = useCart();

  const [category, setCategory] = useState<CategoryFilter>("All");
  const [viewMode, setViewMode] = useState<"deck" | "reels">("deck");
  const [showAlgoInfo, setShowAlgoInfo] = useState(false);

  const rankedDishes = useMemo(
    () =>
      getPersonalizedDishes({
        categoryFilter: category,
        likedIds,
        savedIds,
        skippedIds,
        profile: userProfile,
      }),
    [category, likedIds, savedIds, skippedIds, userProfile]
  );

  const insights = useMemo(
    () =>
      getPersonalizationInsights(likedIds, savedIds, skippedIds, userProfile),
    [likedIds, savedIds, skippedIds, userProfile]
  );

  return (
    <div className="mx-auto max-w-7xl px-4 pb-12 pt-5 sm:px-6">
      {/* Header & View Controls */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#FF5200]/35 bg-[#FF5200]/10 px-3 py-1 text-[11px] font-semibold text-[#FF8A4C]">
            <Sparkles className="h-3 w-3 text-[#FFB800]" />
            For Your Cravings · Live Prototype Feed
          </div>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-white sm:text-4xl">
            Scroll Into Cravings
          </h1>
          <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
            {insights.join(" · ")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAlgoInfo((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
              showAlgoInfo
                ? "border-[#FFB800]/60 bg-[#FFB800]/15 text-[#FFB800]"
                : "border-white/12 bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08]"
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Taste Controls
          </button>

          <div className="inline-flex rounded-full border border-white/12 bg-white/[0.04] p-1">
            <button
              type="button"
              onClick={() => setViewMode("deck")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === "deck"
                  ? "bg-[#FF5200] text-white shadow"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              Swipe Deck
            </button>
            <button
              type="button"
              onClick={() => setViewMode("reels")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === "reels"
                  ? "bg-[#FF5200] text-white shadow"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Grid Feed
            </button>
          </div>
        </div>
      </div>

      {/* Expandable Taste Controls / Prototype Personalisation Panel */}
      {showAlgoInfo && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 rounded-3xl border border-white/10 bg-[#12121A] p-4 sm:p-5"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-sm font-bold text-white">
                Prototype Personalisation Signals
              </h2>
              <p className="text-xs text-zinc-400">
                Simulated local re-ranking using your likes ({likedIds.length}),
                saves ({savedIds.length}), and skips ({skippedIds.length}).
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  updateProfile({ vegPriority: !userProfile.vegPriority })
                }
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                  userProfile.vegPriority
                    ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-300"
                    : "border-white/12 bg-white/[0.04] text-zinc-300"
                }`}
              >
                {userProfile.vegPriority ? "✓ Veg Priority On" : "Prioritise Veg"}
              </button>
              <button
                type="button"
                onClick={() =>
                  updateProfile({ avoidSpicy: !userProfile.avoidSpicy })
                }
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                  userProfile.avoidSpicy
                    ? "border-[#FFB800]/60 bg-[#FFB800]/20 text-[#FFB800]"
                    : "border-white/12 bg-white/[0.04] text-zinc-300"
                }`}
              >
                {userProfile.avoidSpicy ? "✓ Less Spicy Active" : "Reduce Spicy"}
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Working Category Filters */}
      <div className="no-scrollbar mt-5 flex items-center gap-2 overflow-x-auto pb-1">
        {CATEGORY_FILTERS.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`relative shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition active:scale-95 ${
                active
                  ? "border-[#FF5200] bg-[#FF5200] text-white shadow-[0_6px_20px_rgba(255,82,0,0.35)]"
                  : "border-white/10 bg-white/[0.04] text-zinc-300 hover:border-white/25 hover:bg-white/[0.08]"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Main Content */}
      <div className="mt-6">
        {viewMode === "deck" ? (
          <div className="grid items-start gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7 lg:col-start-2 xl:col-span-6 xl:col-start-3">
              <SwipeDeck key={category} dishes={rankedDishes} />
            </div>

            {/* Desktop side guide & queue preview */}
            <aside className="hidden lg:col-span-4 lg:flex lg:flex-col lg:gap-4">
              <div className="rounded-3xl border border-white/10 bg-[#121218] p-5">
                <h3 className="flex items-center gap-2 font-display text-base font-bold text-white">
                  <Flame className="h-4 w-4 text-[#FF5200]" />
                  Up Next in {category}
                </h3>
                <div className="mt-4 flex flex-col gap-3">
                  {rankedDishes.slice(0, 4).map((dish) => (
                    <button
                      key={dish.id}
                      type="button"
                      onClick={() => openDishDetail(dish)}
                      className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-2.5 text-left transition hover:border-[#FF5200]/45 hover:bg-white/[0.06]"
                    >
                      <img
                        src={dish.image}
                        alt={dish.name}
                        className="h-14 w-14 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-white">
                          {dish.name}
                        </p>
                        <p className="truncate text-[11px] text-zinc-400">
                          {dish.recommendationReason}
                        </p>
                        <div className="mt-1 flex items-center gap-2 text-xs">
                          <span className="font-mono-num font-bold text-[#FFB800]">
                            ₹{dish.price}
                          </span>
                          <span className="text-zinc-500">·</span>
                          <span className="text-emerald-400 font-medium">
                            ★ {dish.rating}
                          </span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl border border-white/10 bg-[#111117] p-5 text-xs text-zinc-400">
                <p className="font-semibold text-white">Quick Gestures</p>
                <ul className="mt-2 space-y-1.5">
                  <li>• Drag right or press → to add directly to Cart</li>
                  <li>• Drag left or press ← to skip &amp; train feed</li>
                  <li>• Tap any card to view ingredients &amp; order multiple</li>
                  <li>• Tap Share to drop food cards in friend chat</li>
                </ul>
              </div>
            </aside>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {rankedDishes.map((dish) => {
              const liked = likedIds.includes(dish.id);
              return (
                <motion.div
                  key={dish.id}
                  layout
                  whileHover={{ y: -5 }}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#121218] transition hover:border-[#FF5200]/50"
                >
                  <div
                    onClick={() => openDishDetail(dish)}
                    className="relative aspect-[4/5] w-full cursor-pointer overflow-hidden"
                  >
                    <img
                      src={dish.image}
                      alt={dish.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#121218] via-black/20 to-black/35" />

                    <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                      <span className="truncate rounded-full border border-white/15 bg-black/60 px-2.5 py-1 text-[10px] font-semibold text-[#FFB800] backdrop-blur-md">
                        {dish.recommendationReason}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleLike(dish);
                        }}
                        aria-label="Like dish"
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md"
                      >
                        <Heart
                          className={`h-4 w-4 ${
                            liked ? "fill-rose-500 text-rose-500" : ""
                          }`}
                        />
                      </button>
                    </div>

                    <div className="absolute bottom-3 left-3 right-3">
                      <div className="flex items-center gap-2 text-xs">
                        <VegBadge isVeg={dish.isVeg} />
                        <span className="inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 font-semibold text-emerald-300 backdrop-blur-md">
                          <Star className="h-3 w-3 fill-emerald-400 text-emerald-400" />
                          {dish.rating}
                        </span>
                        <span className="text-zinc-300">
                          {dish.deliveryTime}
                        </span>
                      </div>
                      <h3 className="mt-1.5 font-display text-lg font-bold text-white">
                        {dish.name}
                      </h3>
                      <p className="text-xs text-zinc-400">
                        {dish.restaurantName}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-white/[0.06] p-3.5">
                    <span className="font-mono-num text-base font-extrabold text-white">
                      ₹{dish.price}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openShareModal(dish)}
                        aria-label={`Share ${dish.name}`}
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-[#FFB800] hover:bg-white/10"
                      >
                        <Share2 className="h-4 w-4" />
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
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF5200] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#ff6820] active:scale-95"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" />
                        Add
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
