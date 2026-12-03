import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";
import { createMealPlanEntry, type Recipe } from "@/lib/api";
import { formatDateKey } from "@/lib/date-range";
import { RECOMMENDATION_QUERY_KEY } from "@/lib/recommendations/use-recommendation-data";

// Refreshes everything that shows planned meals after a plan change.
export function useInvalidatePlans() {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: RECOMMENDATION_QUERY_KEY });
    qc.invalidateQueries({ queryKey: ["meal-plan-entries"] });
    qc.invalidateQueries({ queryKey: ["dashboard"] });
    qc.invalidateQueries({ queryKey: ["home"] });
  };
}

// "Cook this" = make it tonight's dinner (an explicit, reversible plan
// entry — not a cooking-history record, since nothing is cooked yet), then
// open the recipe to start cooking.
export function useCookTonight() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const invalidatePlans = useInvalidatePlans();
  const [cookingId, setCookingId] = useState<string | null>(null);

  async function cookThis(recipe: Recipe, alreadyPlannedToday: boolean) {
    if (!user || cookingId) return;
    setCookingId(recipe.id);
    try {
      if (alreadyPlannedToday) {
        toast.success(`${recipe.title} is already on today's plan. Enjoy!`);
      } else {
        await createMealPlanEntry({
          userId: user.id,
          recipeId: recipe.id,
          plannedDate: formatDateKey(new Date()),
          mealType: "dinner",
          servings: recipe.servings,
          notes: null,
        });
        toast.success(`${recipe.title} is tonight's dinner.`);
      }
      invalidatePlans();
      navigate({ to: "/app/recipes/$recipeId", params: { recipeId: recipe.id } });
    } catch (e) {
      const message =
        typeof e === "object" && e !== null && "message" in e
          ? String((e as { message: unknown }).message)
          : null;
      toast.error(message || "Couldn't add this to tonight's plan.");
    } finally {
      setCookingId(null);
    }
  }

  return { cookingId, cookThis };
}
