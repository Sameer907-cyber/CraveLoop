"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  Copy,
  Minus,
  Plus,
  Sparkles,
  Trash2,
  Users,
  Wand2,
  X,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { useCart } from "@/context/CartContext";
import { DISHES, getDishById } from "@/data/dishes";
import { CartItem } from "@/types";
import { VegBadge } from "@/components/VegBadge";

const FRIEND_ROSTER = ["Aarav", "Riya", "Kabir", "Ananya", "Dev", "Meera"];

export function GroupOrder() {
  const router = useRouter();
  const {
    groupOrder,
    createGroupOrder,
    addDishToGroupOrder,
    updateGroupItemQty,
    removeGroupItem,
    simulateFriendGroupPick,
    openDishDetail,
    showToast,
  } = useApp();
  const { replaceCartWithItems } = useCart();

  const [showCreator, setShowCreator] = useState(false);
  const [sessionTitle, setSessionTitle] = useState("Midnight Craving Squad");
  const [selectedFriends, setSelectedFriends] = useState<string[]>([
    "Aarav",
    "Riya",
    "Kabir",
  ]);
  const [searchTerm, setSearchTerm] = useState("");
  const [copiedCode, setCopiedCode] = useState(false);

  const toggleFriend = (name: string) => {
    setSelectedFriends((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
    );
  };

  const filteredMenu = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return DISHES.slice(0, 8);
    return DISHES.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.restaurantName.toLowerCase().includes(q)
    );
  }, [searchTerm]);

  const resolvedItems = useMemo(() => {
    return groupOrder.items
      .map((item) => {
        const dish = getDishById(item.dishId);
        return dish ? { ...item, dish } : null;
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [groupOrder.items]);

  const summary = useMemo(() => {
    const subtotal = resolvedItems.reduce(
      (sum, item) => sum + item.dish.price * item.quantity,
      0
    );
    const deliveryFee = subtotal === 0 ? 0 : subtotal >= 499 ? 0 : 39;
    const taxes = Math.round(subtotal * 0.05);
    const total = subtotal + deliveryFee + taxes;
    const count = resolvedItems.reduce((sum, item) => sum + item.quantity, 0);
    const splitEach = Math.ceil(
      total / Math.max(groupOrder.participants.length, 1)
    );
    return { subtotal, deliveryFee, taxes, total, count, splitEach };
  }, [resolvedItems, groupOrder.participants.length]);

  const handleCheckoutGroup = () => {
    if (resolvedItems.length === 0) return;

    // Merge duplicate dishes while preserving who added them
    const map = new Map<string, CartItem>();
    for (const row of resolvedItems) {
      const existing = map.get(row.dish.id);
      if (existing) {
        existing.quantity += row.quantity;
        if (existing.addedBy && !existing.addedBy.includes(row.addedBy)) {
          existing.addedBy = `${existing.addedBy}, ${row.addedBy}`;
        }
      } else {
        map.set(row.dish.id, {
          dish: row.dish,
          quantity: row.quantity,
          addedBy: row.addedBy,
        });
      }
    }

    replaceCartWithItems(Array.from(map.values()));
    showToast({
      message: "Group order synced to Checkout!",
      subtext: `${summary.count} squad dishes ready in Cart`,
      variant: "success",
    });
    router.push("/cart");
  };

  const copySessionCode = () => {
    navigator.clipboard?.writeText(groupOrder.id).catch(() => {});
    setCopiedCode(true);
    showToast({
      message: `Copied invite code ${groupOrder.id}`,
      variant: "info",
    });
    setTimeout(() => setCopiedCode(false), 1800);
  };

  return (
    <div className="space-y-6">
      {/* Top Group Session Banner */}
      <div className="rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#161421] via-[#111118] to-[#1A110C] p-5 sm:p-7">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                Live Group Session
              </span>
              <button
                type="button"
                onClick={copySessionCode}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-black/40 px-3 py-1 font-mono-num text-xs font-semibold text-zinc-200 hover:border-white/25"
              >
                {groupOrder.id}
                {copiedCode ? (
                  <Check className="h-3 w-3 text-emerald-400" />
                ) : (
                  <Copy className="h-3 w-3 text-zinc-400" />
                )}
              </button>
            </div>
            <h2 className="mt-3 font-display text-2xl font-extrabold text-white sm:text-3xl">
              {groupOrder.title}
            </h2>
            <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
              Everyone picks from one shared feed — view who added each item
              and check out together.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={simulateFriendGroupPick}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#FFB800]/45 bg-[#FFB800]/15 px-4 py-2.5 text-xs font-bold text-[#FFB800] transition hover:bg-[#FFB800]/25 active:scale-95"
            >
              <Wand2 className="h-3.5 w-3.5" />
              Simulate Friend Pick
            </button>
            <button
              type="button"
              onClick={() => setShowCreator(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#FF5200] to-[#FF7A00] px-5 py-2.5 text-xs font-bold text-white shadow-lg transition hover:brightness-110 active:scale-95"
            >
              <Users className="h-3.5 w-3.5" />
              Create Group Order
            </button>
          </div>
        </div>

        {/* Participants Strip */}
        <div className="mt-5 flex flex-wrap gap-2">
          {groupOrder.participants.map((p) => (
            <div
              key={p.id}
              className="flex items-center gap-2 rounded-full border border-white/10 bg-black/35 py-1 pl-1.5 pr-3"
            >
              <span
                className="flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-extrabold text-black"
                style={{ backgroundColor: p.color }}
              >
                {p.initials}
              </span>
              <span className="text-xs font-semibold text-white">{p.name}</span>
              <span
                className={`text-[10px] font-medium ${
                  p.status === "ready" ? "text-emerald-400" : "text-amber-300"
                }`}
              >
                · {p.status === "ready" ? "Locked" : "Picking"}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Main Split: Left = Add Dishes to Group, Right = Shared Basket Summary */}
      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* Left: Quick Add Dishes */}
        <div className="rounded-3xl border border-white/10 bg-[#121218] p-5 lg:col-span-7">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-display text-lg font-bold text-white">
                Add Dishes to Squad Basket
              </h3>
              <p className="text-xs text-zinc-400">
                Drop favorites directly into the shared order
              </p>
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter dishes..."
              className="rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-[#FF5200]/70 focus:outline-none sm:w-48"
            />
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {filteredMenu.map((dish) => (
              <div
                key={dish.id}
                className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-2.5 transition hover:border-white/20"
              >
                <button
                  type="button"
                  onClick={() => openDishDetail(dish)}
                  className="h-16 w-16 shrink-0 overflow-hidden rounded-xl"
                >
                  <img
                    src={dish.image}
                    alt={dish.name}
                    className="h-full w-full object-cover"
                  />
                </button>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <VegBadge isVeg={dish.isVeg} />
                    <button
                      type="button"
                      onClick={() => openDishDetail(dish)}
                      className="truncate text-left text-xs font-bold text-white hover:text-[#FF7A00]"
                    >
                      {dish.name}
                    </button>
                  </div>
                  <p className="truncate text-[11px] text-zinc-400">
                    {dish.restaurantName}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between">
                    <span className="font-mono-num text-xs font-bold text-[#FFB800]">
                      ₹{dish.price}
                    </span>
                    <button
                      type="button"
                      onClick={() => addDishToGroupOrder(dish, "You")}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#FF5200]/20 border border-[#FF5200]/45 px-2.5 py-1 text-[11px] font-bold text-[#FF8A4C] transition hover:bg-[#FF5200] hover:text-white active:scale-95"
                    >
                      <Plus className="h-3 w-3" />
                      Add
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Shared Basket & Attribution */}
        <div className="rounded-3xl border border-white/10 bg-[#121218] p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-white">
              Shared Order Summary
            </h3>
            <span className="rounded-full bg-white/[0.07] px-2.5 py-1 font-mono-num text-xs font-bold text-zinc-200">
              {summary.count} items
            </span>
          </div>

          {resolvedItems.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-white/15 bg-black/25 p-6 text-center">
              <Sparkles className="mx-auto h-7 w-7 text-[#FFB800]" />
              <p className="mt-2 text-sm font-semibold text-white">
                Group basket is fresh!
              </p>
              <p className="mt-1 text-xs text-zinc-400">
                Add dishes from the left or click &quot;Simulate Friend Pick&quot;.
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
              {resolvedItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2.5 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-2.5"
                >
                  <img
                    src={item.dish.image}
                    alt={item.dish.name}
                    className="h-12 w-12 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-white">
                      {item.dish.name}
                    </p>
                    <div className="mt-1 flex items-center gap-1.5">
                      <span
                        className="inline-block h-2 w-2 rounded-full"
                        style={{ backgroundColor: item.addedByColor }}
                      />
                      <span className="text-[11px] font-medium text-zinc-300">
                        Added by{" "}
                        <strong className="text-white">{item.addedBy}</strong>
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1">
                    <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-black/40 p-0.5">
                      <button
                        type="button"
                        onClick={() => updateGroupItemQty(item.id, -1)}
                        aria-label="Decrease group item"
                        className="flex h-6 w-6 items-center justify-center rounded-lg text-zinc-300 hover:bg-white/10"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-5 text-center font-mono-num text-xs font-bold text-white">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateGroupItemQty(item.id, 1)}
                        aria-label="Increase group item"
                        className="flex h-6 w-6 items-center justify-center rounded-lg text-zinc-300 hover:bg-white/10"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono-num text-xs font-bold text-[#FFB800]">
                        ₹{item.dish.price * item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeGroupItem(item.id)}
                        aria-label="Remove group item"
                        className="text-zinc-500 hover:text-rose-400"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Totals */}
          <div className="mt-5 space-y-2 border-t border-white/[0.08] pt-4 text-xs">
            <div className="flex justify-between text-zinc-300">
              <span>Squad Subtotal</span>
              <span className="font-mono-num">₹{summary.subtotal}</span>
            </div>
            <div className="flex justify-between text-zinc-300">
              <span>Shared Delivery</span>
              <span className="font-mono-num">
                {summary.deliveryFee === 0 ? "FREE" : `₹${summary.deliveryFee}`}
              </span>
            </div>
            <div className="flex justify-between text-zinc-300">
              <span>Estimated Taxes (5%)</span>
              <span className="font-mono-num">₹{summary.taxes}</span>
            </div>
            <div className="flex items-center justify-between border-t border-white/[0.08] pt-3 text-sm font-extrabold text-white">
              <span>Group Total</span>
              <span className="font-mono-num text-xl text-[#FF7A00]">
                ₹{summary.total}
              </span>
            </div>
            {summary.total > 0 && (
              <p className="text-right font-mono-num text-[11px] text-emerald-300">
                ≈ ₹{summary.splitEach} per person ({groupOrder.participants.length}{" "}
                friends)
              </p>
            )}
          </div>

          <button
            type="button"
            disabled={resolvedItems.length === 0}
            onClick={handleCheckoutGroup}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#FF5200] to-[#FF7A00] px-5 py-3.5 text-sm font-extrabold text-white shadow-[0_8px_28px_rgba(255,82,0,0.35)] transition hover:brightness-110 disabled:opacity-40 active:scale-[0.98]"
          >
            <span>Sync to Cart &amp; Checkout</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Create New Group Order Modal */}
      <AnimatePresence>
        {showCreator && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowCreator(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl border border-white/12 bg-[#13131B] p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-bold text-white">
                  Create Group Order
                </h3>
                <button
                  type="button"
                  onClick={() => setShowCreator(false)}
                  className="rounded-full bg-white/10 p-1.5 text-zinc-300 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <label className="mt-4 block text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Session Name
              </label>
              <input
                type="text"
                value={sessionTitle}
                onChange={(e) => setSessionTitle(e.target.value)}
                placeholder="e.g. Friday Pizza & Momos"
                className="mt-1.5 w-full rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm text-white focus:border-[#FF5200] focus:outline-none"
              />

              <label className="mt-4 block text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Invite Friends
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {FRIEND_ROSTER.map((friend) => {
                  const selected = selectedFriends.includes(friend);
                  return (
                    <button
                      key={friend}
                      type="button"
                      onClick={() => toggleFriend(friend)}
                      className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                        selected
                          ? "border-[#FF5200] bg-[#FF5200]/20 text-white"
                          : "border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white"
                      }`}
                    >
                      {selected ? "✓ " : "+ "}
                      {friend}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  createGroupOrder(
                    sessionTitle,
                    selectedFriends.length > 0 ? selectedFriends : ["Aarav"]
                  );
                  setShowCreator(false);
                }}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#FF5200] to-[#FF7A00] px-5 py-3 text-sm font-extrabold text-white shadow-lg transition hover:brightness-110"
              >
                <Users className="h-4 w-4" />
                Launch Group Session
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
