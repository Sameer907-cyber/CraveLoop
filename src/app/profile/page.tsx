"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Bookmark,
  Check,
  Clock,
  Edit3,
  Flame,
  Heart,
  MapPin,
  Receipt,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { useCart } from "@/context/CartContext";
import { DISHES } from "@/data/dishes";
import { Dish } from "@/types";
import { VegBadge } from "@/components/VegBadge";

const DIETARY_VIBES = [
  "Cheese Lover",
  "Street Food",
  "Sweet Tooth",
  "Late Night",
  "Spice Fiend",
  "Fresh & Light",
];

type ProfileTab = "saved" | "liked" | "recent" | "orders";

export default function ProfilePage() {
  const {
    userProfile,
    updateProfile,
    likedIds,
    savedIds,
    skippedIds,
    recentlyViewedIds,
    orderHistory,
    toggleLike,
    toggleSave,
    resetSkips,
    openDishDetail,
    showToast,
  } = useApp();
  const { addToCart } = useCart();

  const [activeTab, setActiveTab] = useState<ProfileTab>("saved");
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(userProfile.name);
  const [draftBio, setDraftBio] = useState(userProfile.bio);

  const savedDishes = useMemo(
    () => DISHES.filter((d) => savedIds.includes(d.id)),
    [savedIds]
  );
  const likedDishes = useMemo(
    () => DISHES.filter((d) => likedIds.includes(d.id)),
    [likedIds]
  );
  const recentDishes = useMemo(
    () =>
      recentlyViewedIds
        .map((id) => DISHES.find((d) => d.id === id))
        .filter((d): d is Dish => Boolean(d)),
    [recentlyViewedIds]
  );

  const toggleVibeTag = (tag: string) => {
    const exists = userProfile.dietaryTags.includes(tag);
    updateProfile({
      dietaryTags: exists
        ? userProfile.dietaryTags.filter((t) => t !== tag)
        : [...userProfile.dietaryTags, tag],
    });
  };

  const handleSaveProfile = () => {
    updateProfile({
      name: draftName.trim() || userProfile.name,
      bio: draftBio.trim() || userProfile.bio,
    });
    setEditing(false);
    showToast({ message: "Updated your CraveLoop profile", variant: "info" });
  };

  const activeDishList =
    activeTab === "saved"
      ? savedDishes
      : activeTab === "liked"
      ? likedDishes
      : recentDishes;

  const initials = userProfile.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="mx-auto max-w-6xl px-4 pb-12 pt-6 sm:px-6">
      {/* Top Profile Banner */}
      <div className="rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#171320] via-[#121218] to-[#1A110C] p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-start gap-4 sm:items-center sm:gap-5">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-[#FF5200] to-[#FFB800] font-display text-2xl font-extrabold text-black shadow-[0_0_30px_rgba(255,82,0,0.4)]">
              {initials}
            </div>

            <div>
              {editing ? (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    className="rounded-xl border border-white/15 bg-black/50 px-3 py-1.5 font-display text-lg font-bold text-white focus:border-[#FF5200] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={draftBio}
                    onChange={(e) => setDraftBio(e.target.value)}
                    className="block w-full rounded-xl border border-white/15 bg-black/50 px-3 py-1.5 text-xs text-zinc-200 focus:border-[#FF5200] focus:outline-none sm:w-80"
                  />
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                      {userProfile.name}
                    </h1>
                    <span className="rounded-full bg-[#FF5200]/20 px-2.5 py-0.5 text-xs font-semibold text-[#FF8A4C]">
                      {userProfile.handle}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-300 sm:text-sm">
                    {userProfile.bio}
                  </p>
                  <p className="mt-1.5 inline-flex items-center gap-1 text-xs text-zinc-400">
                    <MapPin className="h-3.5 w-3.5 text-[#FF5200]" />
                    {userProfile.location}
                  </p>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {editing ? (
              <button
                type="button"
                onClick={handleSaveProfile}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-4 py-2 text-xs font-bold text-black"
              >
                <Check className="h-3.5 w-3.5" />
                Save Profile
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setDraftName(userProfile.name);
                  setDraftBio(userProfile.bio);
                  setEditing(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit Profile
              </button>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="mt-6 grid grid-cols-2 gap-3 border-t border-white/[0.08] pt-5 sm:grid-cols-4">
          <div className="rounded-2xl bg-black/35 p-3">
            <p className="font-mono-num text-xl font-extrabold text-white">
              {savedDishes.length}
            </p>
            <p className="text-xs text-zinc-400">Saved Cravings</p>
          </div>
          <div className="rounded-2xl bg-black/35 p-3">
            <p className="font-mono-num text-xl font-extrabold text-rose-400">
              {likedDishes.length}
            </p>
            <p className="text-xs text-zinc-400">Favourites Liked</p>
          </div>
          <div className="rounded-2xl bg-black/35 p-3">
            <p className="font-mono-num text-xl font-extrabold text-[#FFB800]">
              {recentDishes.length}
            </p>
            <p className="text-xs text-zinc-400">Recently Viewed</p>
          </div>
          <div className="rounded-2xl bg-black/35 p-3">
            <p className="font-mono-num text-xl font-extrabold text-emerald-400">
              {orderHistory.length}
            </p>
            <p className="text-xs text-zinc-400">Demo Orders</p>
          </div>
        </div>
      </div>

      {/* Food Preferences & Personalisation Card */}
      <div className="mt-6 rounded-3xl border border-white/10 bg-[#121218] p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
              <Sparkles className="h-4 w-4 text-[#FFB800]" />
              Taste &amp; Feed Preferences
            </h2>
            <p className="text-xs text-zinc-400">
              Saved in LocalStorage · Directly shapes your &quot;For Your
              Cravings&quot; reel order
            </p>
          </div>

          {skippedIds.length > 0 && (
            <button
              type="button"
              onClick={() => {
                resetSkips();
                showToast({
                  message: "Reset skipped dishes in Discover",
                  variant: "info",
                });
              }}
              className="inline-flex items-center gap-1.5 self-start rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 text-xs font-semibold text-zinc-300 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset {skippedIds.length} Skipped
            </button>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() =>
              updateProfile({ vegPriority: !userProfile.vegPriority })
            }
            className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
              userProfile.vegPriority
                ? "border-emerald-400/70 bg-emerald-500/20 text-emerald-300"
                : "border-white/10 bg-white/[0.03] text-zinc-300 hover:bg-white/[0.07]"
            }`}
          >
            {userProfile.vegPriority ? "✓ " : ""}Prioritise Vegetarian Dishes
          </button>

          <button
            type="button"
            onClick={() =>
              updateProfile({ avoidSpicy: !userProfile.avoidSpicy })
            }
            className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
              userProfile.avoidSpicy
                ? "border-[#FFB800]/70 bg-[#FFB800]/20 text-[#FFB800]"
                : "border-white/10 bg-white/[0.03] text-zinc-300 hover:bg-white/[0.07]"
            }`}
          >
            {userProfile.avoidSpicy ? "✓ " : ""}Reduce Spicy Recommendations
          </button>
        </div>

        <div className="mt-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            Craving Vibes
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {DIETARY_VIBES.map((vibe) => {
              const active = userProfile.dietaryTags.includes(vibe);
              return (
                <button
                  key={vibe}
                  type="button"
                  onClick={() => toggleVibeTag(vibe)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                    active
                      ? "border-[#FF5200] bg-[#FF5200]/20 text-[#FF8A4C]"
                      : "border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white"
                  }`}
                >
                  {vibe}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Tabs: Saved / Liked / Viewed / Demo Orders */}
      <div className="no-scrollbar mt-7 flex items-center gap-2 overflow-x-auto pb-1">
        {[
          { id: "saved" as const, label: `Saved (${savedDishes.length})`, icon: Bookmark },
          { id: "liked" as const, label: `Favourites (${likedDishes.length})`, icon: Heart },
          { id: "recent" as const, label: `Recently Viewed (${recentDishes.length})`, icon: Clock },
          { id: "orders" as const, label: `Demo Orders (${orderHistory.length})`, icon: Receipt },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold transition ${
                active
                  ? "border-[#FF5200] bg-[#FF5200] text-white"
                  : "border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="mt-5">
        {activeTab === "orders" ? (
          <div className="space-y-4">
            {orderHistory.length === 0 ? (
              <div className="rounded-3xl border border-white/10 bg-[#121218] p-10 text-center text-sm text-zinc-400">
                No demo orders placed yet.
              </div>
            ) : (
              orderHistory.map((order) => (
                <div
                  key={order.id}
                  className="rounded-3xl border border-white/10 bg-[#121218] p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono-num text-sm font-extrabold text-white">
                          {order.id}
                        </span>
                        <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                          Demo Confirmed
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-zinc-400">
                        {order.placedAt} · {order.eta} · {order.paymentMethod}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono-num text-lg font-extrabold text-[#FF7A00]">
                        ₹{order.total}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          order.items.forEach((item) =>
                            addToCart(item.dish, item.quantity)
                          );
                          showToast({
                            message: `Re-added items from ${order.id}`,
                            variant: "success",
                            actionLabel: "Cart",
                            actionHref: "/cart",
                          });
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#FF5200]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Reorder
                      </button>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 border-t border-white/[0.07] pt-3">
                    {order.items.map((item) => (
                      <span
                        key={item.dish.id}
                        className="rounded-full border border-white/10 bg-black/35 px-3 py-1 text-xs text-zinc-200"
                      >
                        {item.quantity} × {item.dish.name}
                      </span>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        ) : activeDishList.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-white/10 bg-[#121218] p-12 text-center">
            <Flame className="h-8 w-8 text-[#FF5200]" />
            <p className="mt-3 font-display text-lg font-bold text-white">
              Nothing in this list yet
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              Head to Discover to swipe, like, or save dishes to your profile.
            </p>
            <Link
              href="/discover"
              className="mt-4 rounded-full bg-[#FF5200] px-5 py-2 text-xs font-bold text-white"
            >
              Explore Dishes
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {activeDishList.map((dish) => {
              const isSaved = savedIds.includes(dish.id);
              const isLiked = likedIds.includes(dish.id);
              return (
                <motion.div
                  key={dish.id}
                  layout
                  className="flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#121218]"
                >
                  <button
                    type="button"
                    onClick={() => openDishDetail(dish)}
                    className="relative aspect-[16/10] w-full overflow-hidden text-left"
                  >
                    <img
                      src={dish.image}
                      alt={dish.name}
                      className="h-full w-full object-cover transition hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#121218] via-transparent to-black/25" />
                  </button>

                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-center justify-between">
                      <VegBadge isVeg={dish.isVeg} />
                      <span className="text-xs text-zinc-400">
                        {dish.deliveryTime}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => openDishDetail(dish)}
                      className="mt-1.5 text-left font-display text-base font-bold text-white hover:text-[#FF7A00]"
                    >
                      {dish.name}
                    </button>
                    <p className="text-xs text-zinc-400">
                      {dish.restaurantName}
                    </p>

                    <div className="mt-auto flex items-center justify-between pt-4">
                      <span className="font-mono-num text-base font-extrabold text-white">
                        ₹{dish.price}
                      </span>

                      <div className="flex items-center gap-1.5">
                        {activeTab === "saved" && (
                          <button
                            type="button"
                            onClick={() => toggleSave(dish)}
                            aria-label="Unsave dish"
                            className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-400 hover:text-rose-400"
                          >
                            {isSaved ? (
                              <Trash2 className="h-3.5 w-3.5" />
                            ) : (
                              <Bookmark className="h-3.5 w-3.5" />
                            )}
                          </button>
                        )}
                        {activeTab === "liked" && (
                          <button
                            type="button"
                            onClick={() => toggleLike(dish)}
                            aria-label="Unlike dish"
                            className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-rose-400"
                          >
                            <Heart
                              className={`h-3.5 w-3.5 ${
                                isLiked ? "fill-rose-500" : ""
                              }`}
                            />
                          </button>
                        )}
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
                          className="inline-flex items-center gap-1 rounded-xl bg-[#FF5200] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#ff6820]"
                        >
                          <ShoppingBag className="h-3.5 w-3.5" />
                          Add
                        </button>
                      </div>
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
