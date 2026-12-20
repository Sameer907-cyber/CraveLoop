import { CategoryFilter, Dish, RankedDish, UserProfile } from "@/types";
import { DISHES } from "@/data/dishes";

interface PersonalizationParams {
  categoryFilter: CategoryFilter;
  likedIds: string[];
  savedIds: string[];
  skippedIds: string[];
  profile: UserProfile;
}

/**
 * Prototype recommendation scorer.
 * Demonstrates transparent local preference signals (likes, saves, skips, veg/spice filters)
 * without claiming an external ML backend.
 */
export function getPersonalizedDishes({
  categoryFilter,
  likedIds,
  savedIds,
  skippedIds,
  profile,
}: PersonalizationParams): RankedDish[] {
  const likedDishes = DISHES.filter((d) => likedIds.includes(d.id));
  const savedDishes = DISHES.filter((d) => savedIds.includes(d.id));
  const skippedDishes = DISHES.filter((d) => skippedIds.includes(d.id));

  const preferredCategories = new Map<string, number>();
  for (const d of likedDishes) {
    preferredCategories.set(d.category, (preferredCategories.get(d.category) || 0) + 30);
  }
  for (const d of savedDishes) {
    preferredCategories.set(d.category, (preferredCategories.get(d.category) || 0) + 22);
  }

  const savedVegRatio =
    savedDishes.length > 0
      ? savedDishes.filter((d) => d.isVeg).length / savedDishes.length
      : 0;

  const skippedSpicyCount = skippedDishes.filter((d) => d.spiceLevel === "hot").length;
  const reduceSpicy = profile.avoidSpicy || skippedSpicyCount >= 1;

  const filtered = DISHES.filter((dish) => {
    if (categoryFilter === "All") return true;
    if (categoryFilter === "Vegetarian") return dish.isVeg;
    return dish.category === categoryFilter;
  });

  const ranked: RankedDish[] = filtered.map((dish, idx) => {
    let score = 50 + dish.rating * 6 - idx * 0.4;
    let reason = dish.badge ? `${dish.badge} · Near you` : "Curated for tonight's mood";

    const catBoost = preferredCategories.get(dish.category) || 0;
    if (catBoost > 0) {
      score += catBoost;
      const sampleLiked =
        likedDishes.find((l) => l.category === dish.category && l.id !== dish.id) ||
        savedDishes.find((s) => s.category === dish.category && s.id !== dish.id);
      if (sampleLiked) {
        reason = `Because you liked ${sampleLiked.name}`;
      } else {
        reason = `Matches your ${dish.category} cravings`;
      }
    }

    if ((profile.vegPriority || savedVegRatio >= 0.6) && dish.isVeg) {
      score += 24;
      if (catBoost === 0) {
        reason = "Prioritised for your vegetarian taste";
      }
    }

    if (likedDishes.some((d) => d.category === "Desserts") && dish.category === "Desserts") {
      score += 18;
      reason = "Because you love sweet cravings";
    }

    if (reduceSpicy && dish.spiceLevel === "hot") {
      score -= 35;
      reason = profile.avoidSpicy
        ? "Mild preference active · Spice toned down"
        : "Lowered because you skipped spicy picks";
    }

    if (savedIds.includes(dish.id)) {
      score += 10;
      reason = "From your Saved Cravings";
    }

    if (skippedIds.includes(dish.id)) {
      score -= 45;
    }

    return {
      ...dish,
      matchScore: Math.round(score),
      recommendationReason: reason,
    };
  });

  return ranked.sort((a, b) => b.matchScore - a.matchScore);
}

export function getPersonalizationInsights(
  likedIds: string[],
  savedIds: string[],
  skippedIds: string[],
  profile: UserProfile
): string[] {
  const insights: string[] = [];
  const liked = DISHES.filter((d) => likedIds.includes(d.id));
  const saved = DISHES.filter((d) => savedIds.includes(d.id));
  const skipped = DISHES.filter((d) => skippedIds.includes(d.id));

  const topCat = liked[liked.length - 1]?.category || saved[saved.length - 1]?.category;
  if (topCat) {
    insights.push(`Boosting ${topCat} picks from your likes`);
  }
  if (profile.vegPriority || saved.some((d) => d.isVeg)) {
    insights.push("Vegetarian dishes elevated");
  }
  if (profile.avoidSpicy || skipped.some((d) => d.spiceLevel === "hot")) {
    insights.push("Dialing down ultra-spicy dishes");
  }
  if (insights.length === 0) {
    insights.push("Swipe or heart dishes to tune your live feed");
  }
  return insights;
}

export function searchDishes(query: string, dishes: Dish[] = DISHES): Dish[] {
  const q = query.trim().toLowerCase();
  if (!q) return dishes;
  return dishes.filter((d) => {
    const inName = d.name.toLowerCase().includes(q);
    const inRest = d.restaurantName.toLowerCase().includes(q);
    const inCat = d.category.toLowerCase().includes(q);
    const inTags = d.tags.some((t) => t.toLowerCase().includes(q));
    const inIng = d.ingredients.some((i) => i.toLowerCase().includes(q));
    const inVeg = (q === "veg" || q === "vegetarian") && d.isVeg;
    return inName || inRest || inCat || inTags || inIng || inVeg;
  });
}
