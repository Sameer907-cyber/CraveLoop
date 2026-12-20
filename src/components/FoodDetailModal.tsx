"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bookmark,
  Clock,
  Flame,
  Heart,
  Minus,
  Plus,
  Share2,
  ShoppingBag,
  Star,
  Users,
  X,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { useCart } from "@/context/CartContext";
import { VegBadge } from "@/components/VegBadge";

import { Dish } from "@/types";

export function FoodDetailModal() {
  const { activeDetailDish, closeDishDetail } = useApp();

  useEffect(() => {
    if (!activeDetailDish) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDishDetail();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeDetailDish, closeDishDetail]);

  return (
    <AnimatePresence>
      {activeDetailDish && (
        <FoodDetailDialog
          key={activeDetailDish.id}
          dish={activeDetailDish}
          onClose={closeDishDetail}
        />
      )}
    </AnimatePresence>
  );
}

function FoodDetailDialog({
  dish,
  onClose,
}: {
  dish: Dish;
  onClose: () => void;
}) {
  const {
    likedIds,
    savedIds,
    toggleLike,
    toggleSave,
    openShareModal,
    addDishToGroupOrder,
    showToast,
  } = useApp();
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);

  const isLiked = likedIds.includes(dish.id);
  const isSaved = savedIds.includes(dish.id);

  return (
    <motion.div
      key="food-detail-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-md sm:items-center sm:p-4"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={dish.name}
        initial={{ opacity: 0, y: 48, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 40, scale: 0.96 }}
        transition={{ type: "spring", stiffness: 360, damping: 30 }}
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-white/12 bg-[#111117] shadow-[0_32px_90px_rgba(0,0,0,0.85)] sm:rounded-3xl"
      >
        {/* Hero Image */}
        <div className="relative h-64 w-full shrink-0 overflow-hidden sm:h-76">
          <img
            src={dish.image}
            alt={dish.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111117] via-[#111117]/25 to-black/35" />

          {/* Top controls */}
          <div className="absolute inset-x-4 top-4 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/60 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md">
              <Flame className="h-3.5 w-3.5 text-[#FF5200]" />
              {dish.category}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleLike(dish)}
                aria-label="Like dish"
                className={`flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition active:scale-90 ${
                  isLiked
                    ? "border-rose-500/60 bg-rose-500/20 text-rose-400"
                    : "border-white/15 bg-black/55 text-white hover:bg-black/75"
                }`}
              >
                <Heart
                  className={`h-4 w-4 ${isLiked ? "fill-rose-500" : ""}`}
                />
              </button>
              <button
                type="button"
                onClick={() => toggleSave(dish)}
                aria-label="Save dish"
                className={`flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition active:scale-90 ${
                  isSaved
                    ? "border-[#FFB800]/60 bg-[#FFB800]/20 text-[#FFB800]"
                    : "border-white/15 bg-black/55 text-white hover:bg-black/75"
                }`}
              >
                <Bookmark
                  className={`h-4 w-4 ${isSaved ? "fill-[#FFB800]" : ""}`}
                />
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dish details"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/65 text-white backdrop-blur-md transition hover:bg-white/20 active:scale-90"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Bottom badge over image */}
          <div className="absolute bottom-3 left-5 right-5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 rounded-full border border-white/10 bg-black/65 px-3 py-1 backdrop-blur-md">
              <VegBadge isVeg={dish.isVeg} showLabel />
              <span className="text-zinc-600">•</span>
              <span className="text-xs font-medium capitalize text-zinc-200">
                {dish.spiceLevel} spice
              </span>
              <span className="text-zinc-600">•</span>
              <span className="font-mono-num text-xs text-zinc-300">
                {dish.calories}
              </span>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 pb-6 pt-3 sm:px-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#FF7A00]">
                {dish.restaurantName}
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
                {dish.name}
              </h2>
            </div>
            <div className="text-right">
              <div className="flex items-baseline gap-2">
                <span className="font-mono-num text-2xl font-extrabold text-white">
                  ₹{dish.price}
                </span>
                {dish.originalPrice && (
                  <span className="font-mono-num text-sm text-zinc-500 line-through">
                    ₹{dish.originalPrice}
                  </span>
                )}
              </div>
              <div className="mt-1 flex items-center justify-end gap-2 text-xs text-zinc-300">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 font-semibold text-emerald-300">
                  <Star className="h-3 w-3 fill-emerald-400 text-emerald-400" />
                  {dish.rating}
                </span>
                <span className="inline-flex items-center gap-1 text-zinc-400">
                  <Clock className="h-3 w-3 text-[#FFB800]" />
                  {dish.deliveryTime}
                </span>
              </div>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-zinc-300">
            {dish.description}
          </p>

          {/* Ingredients */}
          <div className="mt-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Key Ingredients
            </h3>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {dish.ingredients.map((ing) => (
                <span
                  key={ing}
                  className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-medium text-zinc-200"
                >
                  {ing}
                </span>
              ))}
            </div>
          </div>

          {/* Quick Social Buttons */}
          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                openShareModal(dish);
              }}
              className="flex items-center justify-center gap-2 rounded-2xl border border-white/12 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-zinc-100 transition hover:border-[#FFB800]/50 hover:bg-[#FFB800]/10 active:scale-[0.98]"
            >
              <Share2 className="h-4 w-4 text-[#FFB800]" />
              Share with Friends
            </button>
            <button
              type="button"
              onClick={() => addDishToGroupOrder(dish, "You")}
              className="flex items-center justify-center gap-2 rounded-2xl border border-white/12 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-zinc-100 transition hover:border-emerald-400/50 hover:bg-emerald-500/10 active:scale-[0.98]"
            >
              <Users className="h-4 w-4 text-emerald-400" />
              Add to Group Order
            </button>
          </div>
        </div>

        {/* Sticky Bottom Bar */}
        <div className="flex items-center justify-between gap-3 border-t border-white/[0.08] bg-[#0B0B10] px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.05] p-1">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="flex h-9 w-9 items-center justify-center rounded-xl text-zinc-200 transition hover:bg-white/10 active:scale-90"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-7 text-center font-mono-num text-sm font-bold text-white">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              aria-label="Increase quantity"
              className="flex h-9 w-9 items-center justify-center rounded-xl text-zinc-200 transition hover:bg-white/10 active:scale-90"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              addToCart(dish, quantity);
              showToast({
                message: `Added ${quantity} × ${dish.name}`,
                subtext: `₹${dish.price * quantity} · Ready in ${dish.deliveryTime}`,
                variant: "success",
                actionLabel: "View Cart",
                actionHref: "/cart",
              });
              onClose();
            }}
            className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#FF5200] to-[#FF7A00] px-5 py-3 text-sm font-bold text-white shadow-[0_8px_28px_rgba(255,82,0,0.4)] transition hover:brightness-110 active:scale-[0.98]"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Add to Cart · ₹{dish.price * quantity}</span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
