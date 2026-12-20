"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  CreditCard,
  Flame,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  Users,
  Wallet,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useApp } from "@/context/AppContext";
import { DEMO_ADDRESSES } from "@/data/restaurants";
import { DemoOrder } from "@/types";
import { VegBadge } from "@/components/VegBadge";

const PAYMENT_METHODS = [
  {
    id: "upi",
    label: "Demo UPI (GPay / PhonePe)",
    sub: "Instant simulated tap-to-pay",
    icon: Sparkles,
  },
  {
    id: "card",
    label: "Demo Card •••• 4242",
    sub: "Test Visa · No real charge",
    icon: CreditCard,
  },
  {
    id: "cod",
    label: "Pay on Delivery (Demo)",
    sub: "Simulated cash or QR on arrival",
    icon: Wallet,
  },
];

export default function CartPage() {
  const {
    items,
    hydrated,
    totalCount,
    subtotal,
    deliveryFee,
    taxes,
    total,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();
  const { openDishDetail, placeDemoOrder, showToast } = useApp();

  const [selectedAddressId, setSelectedAddressId] = useState(
    DEMO_ADDRESSES[0].id
  );
  const [selectedPayment, setSelectedPayment] = useState(PAYMENT_METHODS[0].id);
  const [placedOrder, setPlacedOrder] = useState<DemoOrder | null>(null);

  const selectedAddress =
    DEMO_ADDRESSES.find((a) => a.id === selectedAddressId) || DEMO_ADDRESSES[0];

  const handlePlaceOrder = () => {
    if (items.length === 0) return;
    const paymentObj =
      PAYMENT_METHODS.find((p) => p.id === selectedPayment) ||
      PAYMENT_METHODS[0];

    const orderId = `CL-${Math.floor(10000 + Math.random() * 89999)}`;
    const newOrder: DemoOrder = {
      id: orderId,
      items: items.map((i) => ({ ...i })),
      subtotal,
      deliveryFee,
      taxes,
      total,
      address: selectedAddress.line,
      paymentMethod: paymentObj.label,
      placedAt: "Just now",
      eta: selectedAddress.eta,
      isGroupOrder: items.some((i) => Boolean(i.addedBy)),
    };

    placeDemoOrder(newOrder);
    clearCart();
    setPlacedOrder(newOrder);
    showToast({
      message: `Demo Order ${orderId} confirmed!`,
      subtext: `Estimated arrival in ${selectedAddress.eta}`,
      variant: "success",
    });
  };

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="h-64 animate-pulse rounded-3xl bg-white/[0.04]" />
      </div>
    );
  }

  // Animated Order Confirmation Screen
  if (placedOrder) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 320, damping: 26 }}
          className="overflow-hidden rounded-[2rem] border border-emerald-500/35 bg-[#101218] p-6 shadow-[0_24px_80px_rgba(16,185,129,0.18)] sm:p-10"
        >
          <div className="flex flex-col items-center text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 400, delay: 0.1 }}
              className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 ring-8 ring-emerald-500/10"
            >
              <CheckCircle2 className="h-11 w-11" />
            </motion.div>

            <span className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-[#FFB800]/40 bg-[#FFB800]/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#FFB800]">
              Prototype Order Simulation
            </span>

            <h1 className="mt-3 font-display text-3xl font-extrabold text-white sm:text-4xl">
              Your Cravings Are Locked In!
            </h1>
            <p className="mt-2 max-w-md text-sm text-zinc-400">
              This is a simulated hackathon checkout — no real payment was
              charged and no live kitchen dispatch was triggered.
            </p>

            {/* Order ID & ETA */}
            <div className="mt-6 grid w-full max-w-md grid-cols-2 gap-3 rounded-2xl border border-white/10 bg-black/40 p-4">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-zinc-400">
                  Demo Order ID
                </p>
                <p className="mt-1 font-mono-num text-lg font-extrabold text-white">
                  {placedOrder.id}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-zinc-400">
                  Estimated Arrival
                </p>
                <p className="mt-1 font-mono-num text-lg font-extrabold text-emerald-400">
                  {placedOrder.eta}
                </p>
              </div>
            </div>

            {/* Simulated Progress Steps */}
            <div className="mt-7 grid w-full grid-cols-3 gap-2 text-left">
              {[
                { label: "Craving Confirmed", active: true },
                { label: "Kitchen Firing (Sim)", active: true },
                { label: "Rider En Route (Sim)", active: false },
              ].map((step, i) => (
                <div
                  key={step.label}
                  className={`rounded-2xl border p-3 ${
                    step.active
                      ? "border-emerald-500/40 bg-emerald-500/10"
                      : "border-white/10 bg-white/[0.03]"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${
                        step.active
                          ? "bg-emerald-400 animate-pulse"
                          : "bg-zinc-600"
                      }`}
                    />
                    <span className="font-mono-num text-[10px] text-zinc-400">
                      0{i + 1}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-semibold text-white">
                    {step.label}
                  </p>
                </div>
              ))}
            </div>

            {/* Summary Items */}
            <div className="mt-6 w-full rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-left">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Delivering to: {placedOrder.address}</span>
              </div>
              <div className="mt-3 space-y-2 border-t border-white/[0.07] pt-3">
                {placedOrder.items.map((item) => (
                  <div
                    key={item.dish.id}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="text-zinc-200">
                      {item.quantity} × {item.dish.name}
                    </span>
                    <span className="font-mono-num font-semibold text-white">
                      ₹{item.dish.price * item.quantity}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-white/[0.07] pt-3 font-bold text-white">
                <span>Total (Demo Paid via {placedOrder.paymentMethod})</span>
                <span className="font-mono-num text-lg text-[#FF7A00]">
                  ₹{placedOrder.total}
                </span>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                href="/discover"
                onClick={() => setPlacedOrder(null)}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#FF5200] to-[#FF7A00] px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:brightness-110"
              >
                Keep Scrolling Cravings
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/profile"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                View Order in Profile
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pb-12 pt-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/discover"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Continue Discovering
          </Link>
          <h1 className="mt-1.5 font-display text-3xl font-extrabold text-white sm:text-4xl">
            Your Craving Cart{" "}
            <span className="font-mono-num text-xl font-bold text-[#FF5200]">
              ({totalCount})
            </span>
          </h1>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={() => {
              clearCart();
              showToast({ message: "Cleared your cart", variant: "info" });
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-zinc-300 transition hover:border-rose-500/40 hover:text-rose-300"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear Cart
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="mt-10 flex flex-col items-center justify-center rounded-[2rem] border border-white/10 bg-[#111117] px-6 py-16 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FF5200]/15 text-[#FF5200]">
            <ShoppingBag className="h-8 w-8" />
          </div>
          <h2 className="mt-5 font-display text-2xl font-bold text-white">
            Your craving cart is empty
          </h2>
          <p className="mt-2 max-w-sm text-sm text-zinc-400">
            Swipe right on any dish in Discover or grab recommendations shared
            by your friends in Crave Together.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/discover"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#FF5200] to-[#FF7A00] px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:brightness-110"
            >
              <Flame className="h-4 w-4" />
              Explore Food Reels
            </Link>
            <Link
              href="/chat"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              <Users className="h-4 w-4 text-[#FFB800]" />
              Open Group Order
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
          {/* Left: Cart Items */}
          <div className="space-y-4 lg:col-span-7">
            <AnimatePresence initial={false}>
              {items.map((item) => (
                <motion.div
                  key={item.dish.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -40 }}
                  className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-[#121218] p-4 sm:flex-row sm:items-center"
                >
                  <button
                    type="button"
                    onClick={() => openDishDetail(item.dish)}
                    className="h-28 w-full shrink-0 overflow-hidden rounded-2xl sm:h-24 sm:w-24"
                  >
                    <img
                      src={item.dish.image}
                      alt={item.dish.name}
                      className="h-full w-full object-cover transition hover:scale-105"
                    />
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <VegBadge isVeg={item.dish.isVeg} />
                      <span className="text-xs font-medium text-[#FF7A00]">
                        {item.dish.restaurantName}
                      </span>
                      {item.addedBy && (
                        <span className="rounded-full bg-[#FFB800]/15 px-2 py-0.5 text-[10px] font-bold text-[#FFB800]">
                          Added by {item.addedBy}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => openDishDetail(item.dish)}
                      className="mt-1 text-left font-display text-lg font-bold text-white hover:text-[#FF7A00]"
                    >
                      {item.dish.name}
                    </button>

                    <div className="mt-1 flex items-center gap-3 text-xs text-zinc-400">
                      <span className="font-mono-num text-sm font-bold text-zinc-200">
                        ₹{item.dish.price} each
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3 text-[#FFB800]" />
                        {item.dish.deliveryTime}
                      </span>
                    </div>
                  </div>

                  {/* Quantity & Remove */}
                  <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                    <div className="flex items-center gap-1 rounded-2xl border border-white/10 bg-white/[0.04] p-1">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.dish.id, -1)}
                        aria-label={`Decrease ${item.dish.name} quantity`}
                        className="flex h-8 w-8 items-center justify-center rounded-xl text-zinc-200 transition hover:bg-white/10 active:scale-90"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-7 text-center font-mono-num text-sm font-bold text-white">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.dish.id, 1)}
                        aria-label={`Increase ${item.dish.name} quantity`}
                        className="flex h-8 w-8 items-center justify-center rounded-xl text-zinc-200 transition hover:bg-white/10 active:scale-90"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-mono-num text-base font-extrabold text-white">
                        ₹{item.dish.price * item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.dish.id)}
                        aria-label={`Remove ${item.dish.name}`}
                        className="rounded-xl p-1.5 text-zinc-500 transition hover:bg-rose-500/15 hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Demo Delivery Address */}
            <div className="rounded-3xl border border-white/10 bg-[#121218] p-5">
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-white">
                <MapPin className="h-4 w-4 text-[#FF5200]" />
                Select Demo Delivery Address
              </h2>
              <div className="mt-3 grid gap-2.5">
                {DEMO_ADDRESSES.map((addr) => {
                  const active = addr.id === selectedAddressId;
                  return (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => setSelectedAddressId(addr.id)}
                      className={`flex items-start justify-between gap-3 rounded-2xl border p-3.5 text-left transition ${
                        active
                          ? "border-[#FF5200] bg-[#FF5200]/12"
                          : "border-white/10 bg-white/[0.02] hover:bg-white/[0.05]"
                      }`}
                    >
                      <div>
                        <p className="text-sm font-bold text-white">
                          {addr.label}
                        </p>
                        <p className="mt-0.5 text-xs text-zinc-400">
                          {addr.line}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-black/40 px-2.5 py-1 font-mono-num text-[11px] font-semibold text-emerald-300">
                        {addr.eta}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Summary & Demo Checkout */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-3xl border border-white/10 bg-[#121218] p-5 sm:p-6">
              <h2 className="font-display text-lg font-bold text-white">
                Demo Payment Method
              </h2>
              <div className="mt-3 space-y-2">
                {PAYMENT_METHODS.map((pm) => {
                  const Icon = pm.icon;
                  const active = pm.id === selectedPayment;
                  return (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setSelectedPayment(pm.id)}
                      className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition ${
                        active
                          ? "border-[#FFB800] bg-[#FFB800]/10"
                          : "border-white/10 bg-white/[0.02] hover:bg-white/[0.05]"
                      }`}
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.07] text-[#FFB800]">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-white">
                          {pm.label}
                        </p>
                        <p className="text-[11px] text-zinc-400">{pm.sub}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Price Breakdown */}
              <div className="mt-6 space-y-2.5 border-t border-white/[0.08] pt-5 text-sm">
                <div className="flex justify-between text-zinc-300">
                  <span>Item Subtotal</span>
                  <span className="font-mono-num">₹{subtotal}</span>
                </div>
                <div className="flex justify-between text-zinc-300">
                  <span>
                    Delivery Fee{" "}
                    {subtotal >= 499 && (
                      <span className="ml-1 rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                        FREE ≥ ₹499
                      </span>
                    )}
                  </span>
                  <span className="font-mono-num">
                    {deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}
                  </span>
                </div>
                <div className="flex justify-between text-zinc-300">
                  <span>Taxes &amp; Packaging (5%)</span>
                  <span className="font-mono-num">₹{taxes}</span>
                </div>
                <div className="flex items-center justify-between border-t border-white/[0.08] pt-3 text-base font-extrabold text-white">
                  <span>Estimated Total</span>
                  <span className="font-mono-num text-2xl text-[#FF7A00]">
                    ₹{total}
                  </span>
                </div>
              </div>

              {/* Prototype Disclaimer */}
              <div className="mt-4 flex items-start gap-2 rounded-2xl border border-[#FFB800]/25 bg-[#FFB800]/10 p-3 text-[11px] text-[#FFD166]">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Prototype demo checkout only — simulates order confirmation
                  locally with zero real payment or restaurant dispatch.
                </span>
              </div>

              <button
                type="button"
                onClick={handlePlaceOrder}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#FF5200] to-[#FF7A00] px-6 py-4 text-base font-extrabold text-white shadow-[0_10px_32px_rgba(255,82,0,0.4)] transition hover:brightness-110 active:scale-[0.98]"
              >
                Place Demo Order · ₹{total}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
