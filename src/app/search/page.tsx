"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Clock,
  Flame,
  Heart,
  History,
  Search,
  Share2,
  ShoppingBag,
  Star,
  TrendingUp,
  X,
} from "lucide-react";
import { CATEGORY_FILTERS, DISHES } from "@/data/dishes";
import { CategoryFilter } from "@/types";
import { searchDishes } from "@/lib/personalization";
import { useApp } from "@/context/AppContext";
import { useCart } from "@/context/CartContext";
import { VegBadge } from "@/components/VegBadge";

const POPULAR_SEARCHES = [
  "Cheese Burst",
  "Biryani",
  "Saffron",
  "Truffle",
  "Cold Coffee",
  "Momos",
  "Vegetarian",
];

export default function SearchPage() {
  const {
    recentSearches,
    addRecentSearch,
    clearRecentSearches,
    likedIds,
    toggleLike,
    openDishDetail,
    openShareModal,
    showToast,
  } = useApp();
  const { addToCart } = useCart();

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("All");

  const results = useMemo(() => {
    const byQuery = searchDishes(query, DISHES);
    if (category === "All") return byQuery;
    if (category === "Vegetarian") return byQuery.filter((d) => d.isVeg);
    return byQuery.filter((d) => d.category === category);
  }, [query, category]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) addRecentSearch(query.trim());
  };

  const applyQuickTerm = (term: string) => {
    setQuery(term);
    addRecentSearch(term);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-12 pt-6 sm:px-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold text-white sm:text-4xl">
          Search <span className="text-[#FF5200]">Cravings</span>
        </h1>
        <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
          Find any dish by name, restaurant, category, or key ingredient.
        </p>
      </div>

      {/* Search Bar */}
      <form onSubmit={handleSubmit} className="mt-5">
        <div className="relative flex items-center">
          <Search className="pointer-events-none absolute left-4 h-5 w-5 text-zinc-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try 'molten cheddar', 'OvenCraft', 'saffron', 'biryani'..."
            className="w-full rounded-2xl border border-white/12 bg-[#121218] py-3.5 pl-12 pr-12 text-sm text-white placeholder:text-zinc-500 shadow-lg focus:border-[#FF5200] focus:outline-none sm:text-base"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-3.5 rounded-full bg-white/10 p-1.5 text-zinc-300 hover:bg-white/20 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </form>

      {/* Recent & Popular Searches */}
      <div className="mt-5 space-y-4">
        {recentSearches.length > 0 && (
          <div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                <History className="h-3.5 w-3.5" />
                Recent Searches
              </span>
              <button
                type="button"
                onClick={clearRecentSearches}
                className="text-xs text-zinc-500 hover:text-zinc-200"
              >
                Clear
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {recentSearches.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => applyQuickTerm(term)}
                  className="rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-[#FF5200]/50 hover:bg-white/[0.08]"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        )}

        <div>
          <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            <TrendingUp className="h-3.5 w-3.5 text-[#FFB800]" />
            Popular Searches
          </span>
          <div className="mt-2 flex flex-wrap gap-2">
            {POPULAR_SEARCHES.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => applyQuickTerm(term)}
                className="rounded-full border border-[#FFB800]/25 bg-[#FFB800]/10 px-3.5 py-1.5 text-xs font-semibold text-[#FFD166] transition hover:bg-[#FFB800]/20"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Category Filter Strip */}
      <div className="no-scrollbar mt-6 flex items-center gap-2 overflow-x-auto pb-1">
        {CATEGORY_FILTERS.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? "border-[#FF5200] bg-[#FF5200] text-white"
                  : "border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08]"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Results Header */}
      <div className="mt-6 flex items-center justify-between text-xs text-zinc-400">
        <span>
          Showing <strong className="text-white">{results.length}</strong>{" "}
          matching {results.length === 1 ? "dish" : "dishes"}
          {query && (
            <>
              {" "}
              for <strong className="text-[#FF7A00]">&quot;{query}&quot;</strong>
            </>
          )}
        </span>
      </div>

      {/* Results Grid or Empty State */}
      {results.length === 0 ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-[2rem] border border-white/10 bg-[#111117] px-6 py-16 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/[0.05] text-[#FFB800]">
            <Flame className="h-8 w-8" />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-white">
            No cravings matched &quot;{query}&quot;
          </h2>
          <p className="mt-2 max-w-sm text-sm text-zinc-400">
            Try searching by ingredient like &quot;cheddar&quot;, &quot;basil&quot;,
            &quot;saffron&quot;, or clear filters to browse all 18 dishes.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("All");
            }}
            className="mt-5 rounded-full bg-[#FF5200] px-6 py-2.5 text-xs font-bold text-white transition hover:bg-[#ff6820]"
          >
            Reset Search &amp; Filters
          </button>
        </div>
      ) : (
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((dish) => {
            const isLiked = likedIds.includes(dish.id);
            return (
              <motion.div
                key={dish.id}
                layout
                whileHover={{ y: -4 }}
                className="group flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#121218] transition hover:border-[#FF5200]/45"
              >
                <div
                  onClick={() => {
                    if (query.trim()) addRecentSearch(query.trim());
                    openDishDetail(dish);
                  }}
                  className="relative aspect-[16/11] w-full cursor-pointer overflow-hidden"
                >
                  <img
                    src={dish.image}
                    alt={dish.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#121218] via-transparent to-black/30" />
                  <div className="absolute inset-x-3 top-3 flex items-center justify-between">
                    <span className="rounded-full bg-black/65 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
                      {dish.category}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleLike(dish);
                      }}
                      aria-label={`Like ${dish.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md"
                    >
                      <Heart
                        className={`h-4 w-4 ${
                          isLiked ? "fill-rose-500 text-rose-500" : ""
                        }`}
                      />
                    </button>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-center justify-between text-xs">
                    <VegBadge isVeg={dish.isVeg} />
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-300">
                        <Star className="h-3 w-3 fill-emerald-400 text-emerald-400" />
                        {dish.rating}
                      </span>
                      <span className="inline-flex items-center gap-1 text-zinc-400">
                        <Clock className="h-3 w-3 text-[#FFB800]" />
                        {dish.deliveryTime}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openDishDetail(dish)}
                    className="mt-2 text-left"
                  >
                    <h3 className="font-display text-lg font-bold text-white group-hover:text-[#FF7A00]">
                      {dish.name}
                    </h3>
                    <p className="text-xs text-zinc-400">
                      {dish.restaurantName}
                    </p>
                  </button>

                  <p className="mt-2 line-clamp-2 text-xs text-zinc-400">
                    {dish.ingredients.slice(0, 4).join(" · ")}
                  </p>

                  <div className="mt-auto flex items-center justify-between pt-4">
                    <span className="font-mono-num text-lg font-extrabold text-white">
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
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
