import { Link } from "@tanstack/react-router";
import { formatDistanceToNow } from "date-fns";
import {
  CircleCheck,
  CircleDashed,
  CircleHelp,
  CircleMinus,
  History,
  Images,
  Refrigerator,
} from "lucide-react";
import type { Recipe } from "@/lib/api";
import { cookingRatingEmoji, cookingRatingLabel, isCookingRating } from "@/lib/cooking-rating";
import { RecipeCoverImage } from "@/components/app/RecipeCoverImage";
import { Panel } from "./Panel";
import type { LastCooked } from "./use-home-data";

// ─── Last cooked ("currently reading") ──────────────────────────────────────

export function LastCookedCard({
  lastCooked,
  recipe,
}: {
  lastCooked: LastCooked | null | undefined;
  recipe: Recipe | undefined;
}) {
  return (
    <Panel title="Last cooked" icon={History}>
      {!lastCooked ? (
        <p className="rounded-xl border border-dashed border-border bg-cream/40 p-4 text-center text-sm text-cocoa/70">
          Nothing cooked yet. When you mark a recipe as cooked, your latest dish shows up here.
        </p>
      ) : (
        <Link
          to="/app/recipes/$recipeId"
          params={{ recipeId: lastCooked.recipeId }}
          className="group flex flex-col items-center text-center"
        >
          <RecipeCoverImage
            bucket={lastCooked.photo?.bucket ?? recipe?.cover_storage_bucket ?? null}
            path={lastCooked.photo?.path ?? recipe?.cover_storage_path ?? null}
            alt={
              lastCooked.photo
                ? "Your photo of this dish"
                : `${recipe?.title ?? "Recipe"} cover photo`
            }
            className="aspect-[4/3] w-full rounded-xl shadow-[var(--shadow-soft)]"
          />
          <p className="mt-3 font-display text-base text-coffee group-hover:underline">
            {recipe?.title ?? "A recipe you archived"}
          </p>
          <p className="mt-0.5 text-xs text-cocoa/65">
            {formatDistanceToNow(new Date(lastCooked.cookedAt), { addSuffix: true })} ·{" "}
            {lastCooked.timesCooked === 1 ? "first time" : `cooked ${lastCooked.timesCooked} times`}
          </p>
          {isCookingRating(lastCooked.rating) && (
            <span className="mt-2 inline-flex items-center gap-1 rounded-full border border-caramel/40 bg-caramel/10 px-2 py-0.5 text-xs text-cocoa">
              <span aria-hidden="true">{cookingRatingEmoji(lastCooked.rating)}</span>
              {cookingRatingLabel(lastCooked.rating)}
            </span>
          )}
          {lastCooked.notes && (
            <p className="mt-2 line-clamp-2 text-xs italic text-cocoa/75">“{lastCooked.notes}”</p>
          )}
        </Link>
      )}
    </Panel>
  );
}

// ─── Kitchen check ("self care log") ────────────────────────────────────────

const STATUS_META: Record<string, { label: string; icon: typeof CircleCheck; tone: string }> = {
  running_low: { label: "Running low", icon: CircleMinus, tone: "text-caramel" },
  out_of_stock: { label: "Out of stock", icon: CircleDashed, tone: "text-terracotta" },
  unknown: { label: "Check it", icon: CircleHelp, tone: "text-cocoa/50" },
};

export function KitchenCheck({
  attention,
  kitchenCount,
}: {
  attention:
    { items: { id: string; ingredient_name: string; status: string }[]; total: number } | undefined;
  kitchenCount: number | undefined;
}) {
  return (
    <Panel
      title="Kitchen check"
      icon={Refrigerator}
      action={
        <Link to="/app/kitchen" className="text-[11px] font-medium text-cocoa/70 hover:text-cocoa">
          Update
        </Link>
      }
    >
      {!attention ? (
        <div className="h-24 animate-pulse rounded-xl bg-cream-deep/40" aria-hidden="true" />
      ) : kitchenCount === 0 ? (
        <p className="text-sm text-cocoa/70">
          Your Kitchen is empty.{" "}
          <Link to="/app/kitchen" className="text-olive-deep underline">
            Add what you have
          </Link>{" "}
          so Meri knows what you can cook.
        </p>
      ) : attention.total === 0 ? (
        <p className="flex items-center gap-2 text-sm text-olive-deep">
          <CircleCheck className="h-4 w-4" aria-hidden="true" /> All {kitchenCount} items are
          stocked.
        </p>
      ) : (
        <>
          <ul className="flex flex-col gap-2">
            {attention.items.map((item) => {
              const meta = STATUS_META[item.status] ?? STATUS_META.unknown;
              const Icon = meta.icon;
              return (
                <li key={item.id} className="flex items-center gap-2.5 text-xs text-cocoa">
                  <span className="min-w-0 flex-1 truncate capitalize">{item.ingredient_name}</span>
                  <span className={`inline-flex items-center gap-1 ${meta.tone}`}>
                    {meta.label}
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                </li>
              );
            })}
          </ul>
          {attention.total > attention.items.length && (
            <p className="mt-2 text-[11px] text-cocoa/60">
              +{attention.total - attention.items.length} more need a look
            </p>
          )}
        </>
      )}
    </Panel>
  );
}

// ─── Recipe mood board ──────────────────────────────────────────────────────

export function RecipeMoodBoard({ recipes }: { recipes: Recipe[] | undefined }) {
  // Favorites first, then the newest; recipes with a photo before ones without.
  const picks = [...(recipes ?? [])]
    .sort(
      (a, b) =>
        Number(Boolean(b.cover_storage_path)) - Number(Boolean(a.cover_storage_path)) ||
        Number(b.favorited_at != null) - Number(a.favorited_at != null) ||
        b.created_at.localeCompare(a.created_at),
    )
    .slice(0, 9);

  return (
    <Panel title="Recipe mood board" icon={Images}>
      {picks.length === 0 ? (
        <p className="text-sm text-cocoa/70">Your saved recipes will make a little gallery here.</p>
      ) : (
        <ul className="grid grid-cols-3 gap-2">
          {picks.map((r) => (
            <li key={r.id}>
              <Link
                to="/app/recipes/$recipeId"
                params={{ recipeId: r.id }}
                title={r.title}
                className="block overflow-hidden rounded-lg transition hover:opacity-90"
              >
                <RecipeCoverImage
                  bucket={r.cover_storage_bucket}
                  path={r.cover_storage_path}
                  alt={r.title}
                  className="aspect-[4/5] w-full"
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-3 text-center font-hand text-lg text-cocoa/75">
        Cook what makes you happy ♡
      </p>
    </Panel>
  );
}
