"use client";

import React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Send, Sparkles, X, XCircle } from "lucide-react";
import { useApp } from "@/context/AppContext";

export function ToastContainer() {
  const { toasts, dismissToast } = useApp();

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-20 right-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 md:bottom-6 md:right-6"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const icon =
            toast.variant === "success" ? (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
            ) : toast.variant === "skip" ? (
              <XCircle className="h-5 w-5 shrink-0 text-rose-400" />
            ) : toast.variant === "share" ? (
              <Send className="h-5 w-5 shrink-0 text-[#FFB800]" />
            ) : (
              <Sparkles className="h-5 w-5 shrink-0 text-[#FF5200]" />
            );

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 20, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 420, damping: 28 }}
              className="pointer-events-auto flex items-center justify-between gap-3 rounded-2xl border border-white/12 bg-[#14141C]/95 p-3.5 shadow-[0_14px_40px_rgba(0,0,0,0.65)] backdrop-blur-xl"
            >
              <div className="flex min-w-0 items-center gap-3">
                {icon}
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">
                    {toast.message}
                  </p>
                  {toast.subtext && (
                    <p className="truncate text-xs text-zinc-400">
                      {toast.subtext}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                {toast.actionLabel && toast.actionHref && (
                  <Link
                    href={toast.actionHref}
                    onClick={() => dismissToast(toast.id)}
                    className="rounded-xl bg-[#FF5200] px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-[#ff6822]"
                  >
                    {toast.actionLabel}
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  aria-label="Dismiss notification"
                  className="rounded-lg p-1 text-zinc-400 transition hover:bg-white/10 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
