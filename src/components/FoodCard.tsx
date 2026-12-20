"use client";

import React, { useRef } from "react";
import {
  motion,
  PanInfo,
  useMotionValue,
  useTransform,
} from "framer-motion";
import {
  Bookmark,
  Clock,
  Flame,
  Heart,
  Info,
  Share2,
  ShoppingBag,
  Sparkles,
  Star,
} from "lucide-react";
import { RankedDish } from "@/types";
import { VegBadge } from "@/components/VegBadge";

interface FoodCardProps {
  dish: RankedDish;
  stackIndex: number; // 0 = front active card, 1 = next, 2 = third
  isLiked: boolean;
  isSaved: boolean;
  onSwipe: (dir: "left" | "right", dish: RankedDish) => void;
  onTapDetails: (dish: RankedDish) => void;
  onToggleLike: (dish: RankedDish) => void;
  onToggleSave: (dish: RankedDish) => void;
  onShare: (dish: RankedDish) => void;
  onQuickAdd: (dish: RankedDish) => void;
}

export function FoodCard({
  dish,
  stackIndex,
  isLiked,
  isSaved,
  onSwipe,
  onTapDetails,
  onToggleLike,
  onToggleSave,
  onShare,
  onQuickAdd,
}: FoodCardProps) {
  const isFront = stackIndex === 0;
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-240, 240], [-16, 16]);
  const addStampOpacity = useTransform(x, [35, 115], [0, 1]);
  const skipStampOpacity = useTransform(x, [-115, -35], [1, 0]);
  const addBorderOpacity = useTransform(x, [0, 130], [0, 0.85]);
  const skipBorderOpacity = useTransform(x, [-130, 0], [0.85, 0]);

  const draggedDistance = useRef(0);

  const handleDragStart = () => {
    draggedDistance.current = 0;
  };

  const handleDrag = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    draggedDistance.current = Math.max(
      draggedDistance.current,
      Math.hypot(info.offset.x, info.offset.y)
    );
  };

  const handleDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (!isFront) return;
    if (info.offset.x > 105 || info.velocity.x > 460) {
      onSwipe("right", dish);
    } else if (info.offset.x < -105 || info.velocity.x < -460) {
      onSwipe("left", dish);
    }
  };

  const scale = stackIndex === 0 ? 1 : stackIndex === 1 ? 0.95 : 0.9;
  const translateY = stackIndex === 0 ? 0 : stackIndex === 1 ? 14 : 28;
  const zIndex = 30 - stackIndex * 10;

  return (
    <motion.article
      style={{
        x: isFront ? x : 0,
        rotate: isFront ? rotate : 0,
        zIndex,
      }}
      initial={{
        scale: 0.92,
        y: 28,
        opacity: 0,
      }}
      animate={{
        scale,
        y: translateY,
        opacity: stackIndex <= 2 ? 1 - stackIndex * 0.14 : 0,
      }}
      exit={{
        x: x.get() >= 0 ? 460 : -460,
        opacity: 0,
        rotate: x.get() >= 0 ? 18 : -18,
        transition: { duration: 0.25, ease: "easeOut" },
      }}
      transition={{ type: "spring", stiffness: 330, damping: 28 }}
      drag={isFront ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.88}
      onDragStart={handleDragStart}
      onDrag={handleDrag}
      onDragEnd={handleDragEnd}
      whileDrag={{ scale: 1.02 }}
      onClick={() => {
        if (!isFront) return;
        if (draggedDistance.current < 10) {
          onTapDetails(dish);
        }
      }}
      className={`absolute inset-0 select-none overflow-hidden rounded-[2rem] border border-white/15 bg-[#121218] shadow-[0_26px_70px_rgba(0,0,0,0.75)] ${
        isFront ? "cursor-grab active:cursor-grabbing" : "pointer-events-none"
      }`}
    >
      {/* Full-bleed Food Image */}
      <img
        src={dish.image}
        alt={dish.name}
        draggable={false}
        className={`h-full w-full object-cover transition duration-500 ${
          isFront ? "brightness-100" : "brightness-75"
        }`}
      />

      {/* Gradient Cinematic Scrim */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07070A] via-[#07070A]/35 to-black/45" />

      {/* Dynamic Drag Border Glows */}
      {isFront && (
        <>
          <motion.div
            style={{ opacity: addBorderOpacity }}
            className="pointer-events-none absolute inset-0 rounded-[2rem] ring-4 ring-inset ring-emerald-400/90 bg-emerald-500/10"
          />
          <motion.div
            style={{ opacity: skipBorderOpacity }}
            className="pointer-events-none absolute inset-0 rounded-[2rem] ring-4 ring-inset ring-rose-500/80 bg-rose-500/10"
          />
        </>
      )}

      {/* Swipe Action Stamps */}
      {isFront && (
        <>
          <motion.div
            style={{ opacity: addStampOpacity }}
            className="pointer-events-none absolute left-5 top-16 -rotate-12 rounded-2xl border-[3px] border-emerald-400 bg-emerald-950/75 px-4 py-1.5 font-display text-base font-extrabold tracking-wider text-emerald-300 shadow-[0_0_30px_rgba(16,185,129,0.5)] backdrop-blur-md"
          >
            ADD TO CRAVINGS
          </motion.div>
          <motion.div
            style={{ opacity: skipStampOpacity }}
            className="pointer-events-none absolute right-5 top-16 rotate-12 rounded-2xl border-[3px] border-rose-400 bg-rose-950/75 px-4 py-1.5 font-display text-base font-extrabold tracking-wider text-rose-300 shadow-[0_0_30px_rgba(244,63,94,0.4)] backdrop-blur-md"
          >
            NOT TODAY
          </motion.div>
        </>
      )}

      {/* Top Metadata Bar */}
      <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/60 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
            <Sparkles className="h-3 w-3 text-[#FFB800]" />
            {dish.recommendationReason}
          </span>
        </div>

        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(dish);
          }}
          aria-label={isSaved ? "Remove from saved" : "Save dish"}
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border backdrop-blur-md transition active:scale-90 ${
            isSaved
              ? "border-[#FFB800]/60 bg-[#FFB800]/25 text-[#FFB800]"
              : "border-white/15 bg-black/55 text-white hover:bg-black/80"
          }`}
        >
          <Bookmark className={`h-4 w-4 ${isSaved ? "fill-[#FFB800]" : ""}`} />
        </button>
      </div>

      {/* Right-Edge Reel Social Actions Rail */}
      {isFront && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute bottom-36 right-3.5 z-20 flex flex-col items-center gap-3"
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleLike(dish);
            }}
            aria-label="Like dish"
            className="flex flex-col items-center gap-0.5 text-white transition active:scale-90"
          >
            <span
              className={`flex h-11 w-11 items-center justify-center rounded-full border backdrop-blur-md ${
                isLiked
                  ? "border-rose-500/60 bg-rose-500/25 text-rose-400"
                  : "border-white/15 bg-black/55 text-white hover:bg-black/75"
              }`}
            >
              <Heart className={`h-5 w-5 ${isLiked ? "fill-rose-500" : ""}`} />
            </span>
            <span className="font-mono-num text-[10px] font-semibold text-zinc-200 drop-shadow">
              {dish.likesCount + (isLiked ? 1 : 0)}
            </span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onShare(dish);
            }}
            aria-label="Share dish with friends"
            className="flex flex-col items-center gap-0.5 text-white transition active:scale-90"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/55 text-white backdrop-blur-md hover:bg-black/75">
              <Share2 className="h-5 w-5 text-[#FFB800]" />
            </span>
            <span className="text-[10px] font-semibold text-zinc-200 drop-shadow">
              Share
            </span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onTapDetails(dish);
            }}
            aria-label="View dish details"
            className="flex flex-col items-center gap-0.5 text-white transition active:scale-90"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/55 text-white backdrop-blur-md hover:bg-black/75">
              <Info className="h-5 w-5" />
            </span>
            <span className="text-[10px] font-semibold text-zinc-200 drop-shadow">
              Info
            </span>
          </button>
        </div>
      )}

      {/* Bottom Dish Details Overlay */}
      <div className="absolute inset-x-0 bottom-0 p-4 pr-16 sm:p-5 sm:pr-20">
        <div className="flex flex-wrap items-center gap-2">
          <VegBadge isVeg={dish.isVeg} />
          <span className="rounded-full bg-[#FF5200]/90 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
            {dish.category}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-xs font-semibold text-emerald-300 backdrop-blur-md">
            <Star className="h-3 w-3 fill-emerald-400 text-emerald-400" />
            {dish.rating}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-xs text-zinc-200 backdrop-blur-md">
            <Clock className="h-3 w-3 text-[#FFB800]" />
            {dish.deliveryTime}
          </span>
        </div>

        <h2 className="mt-2 font-display text-2xl font-extrabold leading-tight text-white drop-shadow sm:text-3xl">
          {dish.name}
        </h2>

        <p className="mt-0.5 text-xs font-semibold text-[#FF8A4C]">
          {dish.restaurantName}
        </p>

        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-zinc-200 sm:text-sm">
          {dish.shortHook}
        </p>

        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="mt-3.5 flex items-center gap-3"
        >
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono-num text-xl font-extrabold text-white">
              ₹{dish.price}
            </span>
            {dish.originalPrice && (
              <span className="font-mono-num text-xs text-zinc-400 line-through">
                ₹{dish.originalPrice}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onQuickAdd(dish);
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#FF5200] to-[#FF7A00] px-4 py-2 text-xs font-bold text-white shadow-[0_6px_22px_rgba(255,82,0,0.45)] transition hover:brightness-110 active:scale-95"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Add to Cart
          </button>
        </div>

        <p className="mt-2 flex items-center gap-1.5 text-[10px] text-zinc-400">
          <Flame className="h-3 w-3 text-[#FF5200]" />
          Tap card for ingredients &amp; details · Drag right to add
        </p>
      </div>
    </motion.article>
  );
}
