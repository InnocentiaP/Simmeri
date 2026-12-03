import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { listMealPlanEntriesInRange, type MealPlanEntry } from "@/lib/api";
import { addDays, formatDateKey } from "@/lib/date-range";
import { kitchenAttention, monthGridDays } from "@/lib/home-dashboard";

export interface LastCooked {
  id: string;
  recipeId: string;
  cookedAt: string;
  rating: string | null;
  notes: string | null;
  photo: { bucket: string; path: string } | null;
  timesCooked: number;
}

// Everything on Home that isn't recipe recommendations (those come from
// useRecommendationData, shared with Tonight's Deck).
export function useHomeSummary() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["home", "summary", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const [profileRes, kitchenRes, lastRes, shoppingRes] = await Promise.all([
        supabase.from("profiles").select("display_name").eq("id", user!.id).maybeSingle(),
        supabase
          .from("kitchen_items")
          .select("id, ingredient_name, status, storage_location")
          .is("archived_at", null),
        supabase
          .from("cooking_history")
          .select("id, recipe_id, cooked_at, rating, notes")
          .order("cooked_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
        supabase
          .from("shopping_list_items")
          .select("id", { count: "exact", head: true })
          .eq("is_purchased", false),
      ]);
      // A missing profile row isn't fatal; the greeting falls back to the email.
      if (kitchenRes.error) throw kitchenRes.error;
      if (lastRes.error) throw lastRes.error;
      if (shoppingRes.error) throw shoppingRes.error;

      let lastCooked: LastCooked | null = null;
      const last = lastRes.data;
      if (last) {
        const [photoRes, countRes] = await Promise.all([
          supabase
            .from("cooking_photos")
            .select("storage_bucket, storage_path")
            .eq("cooking_history_id", last.id)
            .order("created_at", { ascending: true })
            .limit(1)
            .maybeSingle(),
          supabase
            .from("cooking_history")
            .select("id", { count: "exact", head: true })
            .eq("recipe_id", last.recipe_id),
        ]);
        const photo = photoRes.data;
        lastCooked = {
          id: last.id,
          recipeId: last.recipe_id,
          cookedAt: last.cooked_at,
          rating: last.rating,
          notes: last.notes,
          photo: photo ? { bucket: photo.storage_bucket, path: photo.storage_path } : null,
          timesCooked: countRes.count ?? 1,
        };
      }

      const kitchen = kitchenRes.data ?? [];
      return {
        displayName: profileRes.data?.display_name ?? null,
        kitchenCount: kitchen.length,
        kitchenAttention: kitchenAttention(kitchen),
        lastCooked,
        toBuyCount: shoppingRes.count ?? 0,
      };
    },
  });
}

// Planned meals for the visible calendar month, always including today and
// the next 6 days (for Today's meals and This week), in one request.
export function useHomePlans(month: Date) {
  const grid = monthGridDays(month);
  const today = new Date();
  const weekEnd = addDays(today, 6);
  const start = grid[0] < today ? grid[0] : today;
  const end = grid[grid.length - 1] > weekEnd ? grid[grid.length - 1] : weekEnd;
  const startKey = formatDateKey(start);
  const endKey = formatDateKey(end);

  return useQuery({
    queryKey: ["home", "plans", startKey, endKey],
    queryFn: async () => {
      const entries = await listMealPlanEntriesInRange(startKey, endKey);
      // Skipped and cancelled entries are no longer part of the plan.
      const active = entries.filter((e) => e.status === "planned" || e.status === "cooked");
      const byDate = new Map<string, MealPlanEntry[]>();
      for (const e of active) {
        const list = byDate.get(e.planned_date) ?? [];
        list.push(e);
        byDate.set(e.planned_date, list);
      }
      return { byDate };
    },
    placeholderData: keepPreviousData,
  });
}
