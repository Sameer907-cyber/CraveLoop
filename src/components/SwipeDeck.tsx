"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence } from "framer-motion";
import {
  Check,
  Heart,
  RotateCcw,
  Share2,
  Sparkles,
  Undo2,
  X,
} from "lucide-react";
import { RankedDish } from "@/types";
import { FoodCard } from "@/components/FoodCard";
import { useApp } from "@/context/AppContext";
import { useCart } from "@/context/CartContext";

interface SwipeDeckProps {
  dishes: RankedDish[];
}

export function SwipeDeck({ dishes }: SwipeDeckProps) {
  const {
    likedIds,
    savedIds,
    toggleLike,
    toggleSave,
    recordSkip,
    resetSkips,
    openDishDetail,
    openShareModal,
    showToast,
  } = useApp();
  const { addToCart } = useCart();

  const [swipedOutIds, setSwipedOutIds] = useState<string[]>([]);
  const [history, setHistory] = useState<
    { dish: RankedDish; dir: "left" | "right" }[]
  >([]);

  const remainingDishes = dishes.filter((d) => !swipedOutIds.includes(d.id));
  const activeDish = remainingDishes[0];
  const visibleStack = remainingDishes.slice(0, 3);

  const handleSwipe = useCallback(
    (dir: "left" | "right", dish: RankedDish) => {
      setSwipedOutIds((prev) =>
        prev.includes(dish.id) ? prev : [...prev, dish.id]
      );
      setHistory((prev) => [...prev, { dish, dir }]);

      if (dir === "right") {
        addToCart(dish, 1);
        showToast({
          message: `Added ${dish.name} to Cravings`,
          subtext: `₹${dish.price} · ${dish.restaurantName}`,
          variant: "success",
          actionLabel: "View Cart",
          actionHref: "/cart",
        });
      } else {
        recordSkip(dish);
        showToast({
          message: `Skipped ${dish.name}`,
          subtext:
            dish.spiceLevel === "hot"
              ? "Noted! Dialing down spicy picks"
              : "Moving to your next craving",
          variant: "skip",
        });
      }
    },
    [addToCart, recordSkip, showToast]
  );

  const handleRewind = useCallback(() => {
    if (history.length === 0) return;
    const last = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setSwipedOutIds((prev) => prev.filter((id) => id !== last.dish.id));
    showToast({
      message: `Brought back ${last.dish.name}`,
      variant: "info",
    });
  }, [history, showToast]);

  // Desktop keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        !activeDish
      ) {
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        handleSwipe("right", activeDish);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        handleSwipe("left", activeDish);
      } else if (e.key === "z" || e.key === "Z") {
        handleRewind();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeDish, handleSwipe, handleRewind]);

  const handleQuickAdd = (dish: RankedDish) => {
    addToCart(dish, 1);
    showToast({
      message: `Added ${dish.name} to Cart`,
      subtext: `₹${dish.price} · Swipe right next time for instant add!`,
      variant: "success",
      actionLabel: "Cart",
      actionHref: "/cart",
    });
  };

  if (dishes.length === 0) {
    return (
      <div className="mx-auto flex h-[480px] max-w-md flex-col items-center justify-center rounded-[2rem] border border-white/10 bg-[#111117] p-8 text-center">
        <Sparkles className="h-10 w-10 text-[#FF5200]" />
        <h3 className="mt-4 font-display text-xl font-bold text-white">
          No dishes in this filter yet
        </h3>
        <p className="mt-2 text-sm text-zinc-400">
          Try switching back to All cravings or adjusting your profile spice
          filters.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center">
      {/* Progress indicator */}
      <div className="mb-3 flex w-full max-w-[410px] items-center justify-between px-1 text-xs text-zinc-400">
        <span className="font-mono-num">
          {Math.min(swipedOutIds.length + 1, dishes.length)} / {dishes.length}{" "}
          cravings
        </span>
        <div className="flex flex-1 items-center gap-1 px-3">
          {dishes.slice(0, 12).map((d, i) => {
            const passed = swipedOutIds.includes(d.id);
            const current = activeDish?.id === d.id;
            return (
              <span
                key={d.id}
                className={`h-1 flex-1 rounded-full transition-all ${
                  current
                    ? "bg-[#FF5200]"
                    : passed
                    ? "bg-white/40"
                    : "bg-white/12"
                } ${i > 8 ? "hidden sm:block" : ""}`}
              />
            );
          })}
        </div>
        <span className="text-[11px] text-zinc-500 hidden sm:inline">
          ← Skip · Add →
        </span>
      </div>

      {/* 3D Stacked Deck Stage */}
      <div className="relative h-[535px] w-full max-w-[410px] sm:h-[580px]">
        {visibleStack.length > 0 ? (
          <AnimatePresence mode="popLayout">
            {[...visibleStack].reverse().map((dish) => {
              const stackIndex = visibleStack.findIndex((d) => d.id === dish.id);
              return (
                <FoodCard
                  key={dish.id}
                  dish={dish}
                  stackIndex={stackIndex}
                  isLiked={likedIds.includes(dish.id)}
                  isSaved={savedIds.includes(dish.id)}
                  onSwipe={handleSwipe}
                  onTapDetails={openDishDetail}
                  onToggleLike={toggleLike}
                  onToggleSave={toggleSave}
                  onShare={openShareModal}
                  onQuickAdd={handleQuickAdd}
                />
              );
            })}
          </AnimatePresence>
        ) : (
          <div className="flex h-full flex-col items-center justify-center rounded-[2rem] border border-white/12 bg-[#121218] p-8 text-center shadow-2xl">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#FF5200] to-[#FFB800] text-black shadow-[0_0_32px_rgba(255,82,0,0.4)]">
              <Sparkles className="h-8 w-8" />
            </div>
            <h3 className="mt-5 font-display text-2xl font-extrabold text-white">
              You scrolled every craving!
            </h3>
            <p className="mt-2 max-w-xs text-sm text-zinc-400">
              Ready to lock in your cart, or loop back through the deck with
              your updated taste score?
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSwipedOutIds([]);
                  setHistory([]);
                  resetSkips();
                }}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/12 active:scale-95"
              >
                <RotateCcw className="h-4 w-4" />
                Replay Deck
              </button>
              <Link
                href="/cart"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#FF5200] to-[#FF7A00] px-6 py-2.5 text-sm font-bold text-white shadow-lg transition hover:brightness-110 active:scale-95"
              >
                Go to Cart
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Tactile Swipe Controls Dock (great for desktop + accessibility) */}
      {activeDish && (
        <div className="mt-6 flex items-center justify-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => handleSwipe("left", activeDish)}
            aria-label="Swipe left to skip"
            className="flex h-14 w-14 items-center justify-center rounded-full border border-rose-500/40 bg-rose-500/12 text-rose-400 shadow-lg transition hover:scale-105 hover:bg-rose-500/25 active:scale-90"
          >
            <X className="h-6 w-6" />
          </button>

          <button
            type="button"
            onClick={handleRewind}
            disabled={history.length === 0}
            aria-label="Rewind last card"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-zinc-300 transition hover:bg-white/10 disabled:opacity-35 active:scale-90"
          >
            <Undo2 className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => toggleLike(activeDish)}
            aria-label="Like current dish"
            className={`flex h-12 w-12 items-center justify-center rounded-full border transition hover:scale-105 active:scale-90 ${
              likedIds.includes(activeDish.id)
                ? "border-rose-500 bg-rose-500/25 text-rose-400"
                : "border-white/15 bg-white/[0.05] text-white hover:bg-white/10"
            }`}
          >
            <Heart
              className={`h-5 w-5 ${
                likedIds.includes(activeDish.id) ? "fill-rose-500" : ""
              }`}
            />
          </button>

          <button
            type="button"
            onClick={() => openShareModal(activeDish)}
            aria-label="Share current dish"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-[#FFB800] transition hover:bg-white/10 active:scale-90"
          >
            <Share2 className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => handleSwipe("right", activeDish)}
            aria-label="Swipe right to add to cart"
            className="flex h-14 w-14 items-center justify-center rounded-full border border-emerald-400/60 bg-emerald-500/20 text-emerald-300 shadow-[0_0_28px_rgba(16,185,129,0.3)] transition hover:scale-105 hover:bg-emerald-500/35 active:scale-90"
          >
            <Check className="h-6 w-6" />
          </button>
        </div>
      )}
    </div>
  );
}
