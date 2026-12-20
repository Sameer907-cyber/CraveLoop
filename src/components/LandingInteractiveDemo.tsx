"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  animate,
  motion,
  PanInfo,
  useMotionValue,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  Check,
  RotateCcw,
  Star,
  X,
} from "lucide-react";
import { DISHES } from "@/data/dishes";
import { useCart } from "@/context/CartContext";
import { useApp } from "@/context/AppContext";

const DEMO_CARDS = [DISHES[0], DISHES[1], DISHES[8]];

export function LandingInteractiveDemo() {
  const [index, setIndex] = useState(0);
  const [lastResult, setLastResult] = useState<string | null>(null);
  const { addToCart } = useCart();
  const { showToast } = useApp();

  const x = useMotionValue(0);
  const rotate = useTransform(x, [-180, 180], [-14, 14]);
  const addOpacity = useTransform(x, [35, 110], [0, 1]);
  const skipOpacity = useTransform(x, [-110, -35], [1, 0]);

  const currentDish = DEMO_CARDS[index % DEMO_CARDS.length];
  const nextDish = DEMO_CARDS[(index + 1) % DEMO_CARDS.length];

  const triggerSwipe = (dir: "left" | "right") => {
    const targetX = dir === "right" ? 360 : -360;
    animate(x, targetX, {
      duration: 0.28,
      ease: "easeOut",
      onComplete: () => {
        if (dir === "right") {
          addToCart(currentDish, 1);
          setLastResult(`Added ${currentDish.name} to your cart!`);
          showToast({
            message: `Added ${currentDish.name}`,
            subtext: "Try swiping more in Discover!",
            variant: "success",
            actionLabel: "Cart",
            actionHref: "/cart",
          });
        } else {
          setLastResult(`Skipped ${currentDish.name}`);
        }
        setIndex((i) => i + 1);
        x.set(0);
      },
    });
  };

  const onDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (info.offset.x > 90 || info.velocity.x > 420) {
      triggerSwipe("right");
    } else if (info.offset.x < -90 || info.velocity.x < -420) {
      triggerSwipe("left");
    } else {
      animate(x, 0, { type: "spring", stiffness: 450, damping: 28 });
    }
  };

  return (
    <div className="flex flex-col items-center">
      <div className="relative h-[370px] w-full max-w-[300px] select-none">
        {/* Back preview card */}
        <div className="absolute inset-0 translate-y-3 scale-[0.94] overflow-hidden rounded-3xl border border-white/10 bg-[#15151E] opacity-65">
          <img
            src={nextDish.image}
            alt={nextDish.name}
            className="h-full w-full object-cover brightness-75"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
        </div>

        {/* Interactive draggable demo card */}
        <motion.div
          key={currentDish.id}
          style={{ x, rotate }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.85}
          onDragEnd={onDragEnd}
          whileTap={{ scale: 1.02 }}
          className="absolute inset-0 cursor-grab overflow-hidden rounded-3xl border border-white/15 bg-[#121219] shadow-[0_24px_60px_rgba(0,0,0,0.7)] active:cursor-grabbing"
        >
          <img
            src={currentDish.image}
            alt={currentDish.name}
            draggable={false}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-black/20" />

          {/* Swipe Stamps */}
          <motion.div
            style={{ opacity: addOpacity }}
            className="pointer-events-none absolute left-4 top-6 -rotate-12 rounded-xl border-2 border-emerald-400 bg-emerald-500/20 px-3 py-1 text-xs font-extrabold tracking-wider text-emerald-300 backdrop-blur-sm"
          >
            ADD TO CRAVINGS
          </motion.div>
          <motion.div
            style={{ opacity: skipOpacity }}
            className="pointer-events-none absolute right-4 top-6 rotate-12 rounded-xl border-2 border-rose-400 bg-rose-500/20 px-3 py-1 text-xs font-extrabold tracking-wider text-rose-300 backdrop-blur-sm"
          >
            NOT TODAY
          </motion.div>

          <div className="absolute inset-x-0 bottom-0 p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="rounded-full bg-[#FF5200] px-2.5 py-0.5 font-bold text-white">
                {currentDish.category}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 font-semibold text-emerald-300 backdrop-blur-md">
                <Star className="h-3 w-3 fill-emerald-400 text-emerald-400" />
                {currentDish.rating}
              </span>
            </div>
            <h4 className="mt-2 font-display text-lg font-bold text-white">
              {currentDish.name}
            </h4>
            <div className="mt-0.5 flex items-center justify-between text-xs text-zinc-300">
              <span>{currentDish.restaurantName}</span>
              <span className="font-mono-num font-bold text-[#FFB800]">
                ₹{currentDish.price}
              </span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Interactive buttons below demo card */}
      <div className="mt-6 flex items-center gap-3">
        <button
          type="button"
          onClick={() => triggerSwipe("left")}
          aria-label="Demo swipe left to skip"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-rose-500/40 bg-rose-500/10 text-rose-400 transition hover:bg-rose-500/20 active:scale-90"
        >
          <X className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={() => {
            setIndex(0);
            setLastResult(null);
          }}
          aria-label="Reset demo deck"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-zinc-400 transition hover:text-white active:scale-90"
        >
          <RotateCcw className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => triggerSwipe("right")}
          aria-label="Demo swipe right to add to cart"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-emerald-500/50 bg-emerald-500/15 text-emerald-400 shadow-[0_0_24px_rgba(16,185,129,0.25)] transition hover:bg-emerald-500/25 active:scale-90"
        >
          <Check className="h-5 w-5" />
        </button>
      </div>

      <p className="mt-3 min-h-[20px] text-center text-xs text-zinc-400">
        {lastResult ? (
          <span className="text-emerald-400 font-medium">{lastResult}</span>
        ) : (
          "Drag card left or right — or tap the buttons!"
        )}
      </p>

      <Link
        href="/discover"
        className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF7A00] hover:underline"
      >
        Open full 18-dish discovery deck <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}
