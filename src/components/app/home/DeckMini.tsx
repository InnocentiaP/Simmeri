import { useCallback, useEffect, useMemo, useReducer, useState, type KeyboardEvent } from "react";
import { Link } from "@tanstack/react-router";
import { AnimatePresence, useReducedMotion } from "motion/react";
import {
  BookOpen,
  CalendarPlus,
  Flame,
  Heart,
  Maximize2,
  Shuffle,
  Sparkles,
  Undo2,
  X,
} from "lucide-react";
import type { Recipe } from "@/lib/api";
import { formatDateKey } from "@/lib/date-range";
import { recommend, scoreRecipe } from "@/lib/recommendations/score";
import type { RecommendationData } from "@/lib/recommendations/use-recommendation-data";
import {
  deckReducer,
  remainingCards,
  shortlistIds,
  type DeckDecision,
} from "@/lib/recommendations/deck-state";
import {
  deckSeed,
  loadDeck,
  loadShuffleCount,
  saveDeck,
  saveShuffleCount,
} from "@/lib/recommendations/deck-storage";
import { DeckCardBody } from "@/components/app/deck/DeckCardBody";
import { SwipeCard } from "@/components/app/deck/SwipeCard";
import { useCookTonight, useInvalidatePlans } from "@/components/app/deck/use-cook-tonight";
import { MealPlanEntryForm } from "@/components/app/MealPlanEntryForm";
import { Panel } from "./Panel";

interface DeckMiniProps {
  data: RecommendationData | undefined;
  isLoading: boolean;
  now: Date;
}

// Tonight's Deck on Home. Same ranking, daily shuffle, and session state as
// /app/tonight (decisions made here show up there and vice versa). Swiping is
// optional: every action is a button, and ← / → / Z work while the deck has
// focus — not page-wide, so arrow keys still scroll Home normally.
export function DeckMini({ data, isLoading, now }: DeckMiniProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const invalidatePlans = useInvalidatePlans();
  const { cookingId, cookThis } = useCookTonight();
  const [deck, dispatch] = useReducer(deckReducer, undefined, loadDeck);
  const [shuffleCount, setShuffleCount] = useState(loadShuffleCount);
  const [planRecipe, setPlanRecipe] = useState<Recipe | null>(null);
  const [announcement, setAnnouncement] = useState("");

  useEffect(() => saveDeck(deck), [deck]);
  useEffect(() => saveShuffleCount(shuffleCount), [shuffleCount]);

  const seed = deckSeed(now, shuffleCount);
  const ranked = useMemo(
    () =>
      data
        ? recommend(data.inputs, {
            mood: "any",
            now,
            includeNeedsShopping: true,
            includeNotReady: true,
            seed,
          })
        : [],
    [data, now, seed],
  );
  const rankedIds = useMemo(() => ranked.map((r) => r.recipeId), [ranked]);
  const remaining = remainingCards(rankedIds, deck);
  const currentId = remaining[0] ?? null;
  const shortlist = shortlistIds(deck).filter((id) => data?.recipesById.has(id));

  // Reasons from the ranking; recipes brought back by Undo may have dropped
  // out of it, so fall back to scoring them directly.
  const reasonsFor = (recipeId: string): string[] => {
    const ranking = ranked.find((r) => r.recipeId === recipeId);
    if (ranking) return ranking.reasons;
    const input = data?.inputs.find((i) => i.recipeId === recipeId);
    return input ? scoreRecipe(input, "any", now).reasons : [];
  };

  const decide = useCallback(
    (decision: DeckDecision) => {
      if (!currentId) return;
      const title = data?.recipesById.get(currentId)?.title ?? "Recipe";
      dispatch({ type: "decide", recipeId: currentId, decision });
      setAnnouncement(
        decision === "shortlist" ? `${title} added to your shortlist.` : `${title} skipped.`,
      );
    },
    [currentId, data],
  );

  const undo = useCallback(() => {
    const last = deck.history[deck.history.length - 1];
    if (!last) return;
    dispatch({ type: "undo" });
    setAnnouncement(`Brought back ${data?.recipesById.get(last.recipeId)?.title ?? "recipe"}.`);
  }, [deck.history, data]);

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.altKey || e.metaKey || e.ctrlKey || planRecipe) return;
    const target = e.target as HTMLElement;
    if (target.closest("input, textarea, select, [contenteditable='true']")) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      decide("skip");
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      decide("shortlist");
    } else if (e.key.toLowerCase() === "z" && !e.shiftKey) {
      e.preventDefault();
      undo();
    }
  }

  const openFull = (
    <Link
      to="/app/tonight"
      className="inline-flex items-center gap-1 text-[11px] font-medium text-cocoa/70 hover:text-cocoa"
    >
      <Maximize2 className="h-3 w-3" aria-hidden="true" /> Full deck
    </Link>
  );

  if (isLoading || !data) {
    return (
      <Panel title="Tonight's Deck" icon={Sparkles} action={openFull}>
        <div className="h-64 animate-pulse rounded-2xl bg-cream-deep/40" aria-hidden="true" />
        <p className="sr-only">Shuffling tonight's ideas…</p>
      </Panel>
    );
  }

  const recipe = currentId ? data.recipesById.get(currentId) : undefined;
  const readiness = currentId ? data.readinessById.get(currentId) : undefined;

  return (
    <Panel title="Tonight's Deck" icon={Sparkles} action={openFull}>
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>

      {data.inputs.length === 0 ? (
        <Empty>
          Save a few recipes and Meri will deal you ideas here.{" "}
          <Link to="/app/recipes/import" className="text-olive-deep underline">
            Import one
          </Link>{" "}
          or{" "}
          <Link to="/app/recipes/new" className="text-olive-deep underline">
            add your own
          </Link>
          .
        </Empty>
      ) : !recipe || !readiness || !currentId ? (
        <Empty>
          You've seen every recipe today.{" "}
          <Link to="/app/tonight" className="text-olive-deep underline">
            Open the full deck
          </Link>{" "}
          to compare your shortlist or go around again.
        </Empty>
      ) : (
        <div
          role="group"
          aria-label="Recipe deck. Left arrow skips, right arrow shortlists, Z undoes."
          aria-keyshortcuts="ArrowLeft ArrowRight Z"
          tabIndex={0}
          onKeyDown={onKeyDown}
          className="grid gap-4 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-olive/60 sm:grid-cols-[minmax(0,1fr)_minmax(0,13rem)]"
        >
          <div className="relative mx-auto w-full max-w-sm">
            {remaining.length > 1 && (
              <div
                aria-hidden="true"
                className="absolute inset-x-3 -bottom-2 top-3 rounded-[28px] border border-border/60 bg-cream shadow-[var(--shadow-cozy)]"
              />
            )}
            <AnimatePresence mode="popLayout" initial={false}>
              <SwipeCard
                key={currentId}
                title={recipe.title}
                reduceMotion={reduceMotion}
                onSwipe={decide}
              >
                <DeckCardBody
                  compact
                  recipe={recipe}
                  readiness={readiness}
                  cooking={data.cookingById.get(currentId)}
                  reasons={reasonsFor(currentId)}
                />
              </SwipeCard>
            </AnimatePresence>
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-xs text-cocoa/60">
              {remaining.length} {remaining.length === 1 ? "idea" : "ideas"} left · new order every
              day
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => decide("skip")}
                className="flex items-center justify-center gap-1.5 rounded-full border border-border/70 bg-cream/60 px-3 py-2 text-sm font-medium text-cocoa hover:bg-cream-deep/50"
              >
                <X className="h-4 w-4" /> Skip
              </button>
              <button
                type="button"
                onClick={() => decide("shortlist")}
                className="flex items-center justify-center gap-1.5 rounded-full border border-terracotta/40 bg-terracotta/10 px-3 py-2 text-sm font-medium text-terracotta hover:bg-terracotta/15"
              >
                <Heart className="h-4 w-4" /> Save
              </button>
            </div>
            <button
              type="button"
              disabled={cookingId !== null}
              onClick={() => void cookThis(recipe, data.plannedTodayIds.has(currentId))}
              className="flex items-center justify-center gap-1.5 rounded-full bg-olive-deep px-3 py-2 text-sm font-semibold text-primary-foreground hover:bg-olive disabled:opacity-60"
            >
              <Flame className="h-4 w-4" /> {cookingId === currentId ? "Adding…" : "Cook tonight"}
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPlanRecipe(recipe)}
                className="flex items-center justify-center gap-1 rounded-full border border-border/70 bg-background px-2 py-1.5 text-xs text-cocoa hover:bg-cream-deep/40"
              >
                <CalendarPlus className="h-3.5 w-3.5" /> Plan a day
              </button>
              <Link
                to="/app/recipes/$recipeId"
                params={{ recipeId: currentId }}
                className="flex items-center justify-center gap-1 rounded-full border border-border/70 bg-background px-2 py-1.5 text-xs text-cocoa hover:bg-cream-deep/40"
              >
                <BookOpen className="h-3.5 w-3.5" /> View
              </Link>
            </div>
            <div className="flex items-center justify-between text-xs text-cocoa/65">
              <button
                type="button"
                onClick={() => {
                  setShuffleCount((n) => n + 1);
                  setAnnouncement("Deck shuffled.");
                }}
                disabled={remaining.length < 2}
                className="inline-flex items-center gap-1 rounded-full px-2 py-1 hover:bg-cream-deep/40 disabled:opacity-40"
              >
                <Shuffle className="h-3.5 w-3.5" /> Shuffle
              </button>
              <button
                type="button"
                onClick={undo}
                disabled={deck.history.length === 0}
                className="inline-flex items-center gap-1 rounded-full px-2 py-1 hover:bg-cream-deep/40 disabled:opacity-40"
              >
                <Undo2 className="h-3.5 w-3.5" /> Undo
              </button>
            </div>
            {shortlist.length > 0 && (
              <Link
                to="/app/tonight"
                className="rounded-xl border border-terracotta/30 bg-terracotta/5 px-3 py-2 text-xs text-terracotta hover:bg-terracotta/10"
              >
                ♥ {shortlist.length} saved — compare in the full deck
              </Link>
            )}
            <p className="mt-auto text-[11px] text-cocoa/50">
              <span className="sm:hidden">Swipe left to skip, right to save.</span>
              <span className="hidden sm:inline">Drag the card, or focus it and use ← → Z.</span>
            </p>
          </div>
        </div>
      )}

      {planRecipe && (
        <MealPlanEntryForm
          mode="create"
          recipe={planRecipe}
          defaultDate={formatDateKey(new Date())}
          defaultMealType="dinner"
          onDone={() => {
            dispatch({ type: "decide", recipeId: planRecipe.id, decision: "planned" });
            setAnnouncement(`${planRecipe.title} added to your meal plan.`);
            setPlanRecipe(null);
            invalidatePlans();
          }}
          onClose={() => setPlanRecipe(null)}
        />
      )}
    </Panel>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-cream/40 p-6 text-center text-sm text-cocoa/70">
      {children}
    </div>
  );
}
