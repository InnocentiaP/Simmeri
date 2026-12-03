import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { House, Sparkles } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { formatDateKey, compareMealSlots } from "@/lib/date-range";
import {
  displayNameFrom,
  greetingFor,
  HOME_QUOTES,
  MERI_TIPS,
  pickForDay,
} from "@/lib/home-dashboard";
import { useRecommendationData } from "@/lib/recommendations/use-recommendation-data";
import { useHomePlans, useHomeSummary } from "@/components/app/home/use-home-data";
import { HomeFooterBanner, HomeHero } from "@/components/app/home/HomeBanners";
import { GreetingCard } from "@/components/app/home/GreetingCard";
import { MeriTip, QuickActions, QuickNavTiles } from "@/components/app/home/QuickNav";
import { DeckMini } from "@/components/app/home/DeckMini";
import { MonthCalendar, TodaysMeals, WeekPlanTable } from "@/components/app/home/PlanWidgets";
import { KitchenCheck, LastCookedCard, RecipeMoodBoard } from "@/components/app/home/SideWidgets";

export const Route = createFileRoute("/_authenticated/app/")({
  head: () => ({ meta: [{ title: "Home — Simmeri" }] }),
  component: Home,
});

// Home dashboard: a cozy overview of the whole cooking loop — decide
// (Tonight's Deck), plan (today, this week, the month), cook (last cooked),
// and keep the Kitchen honest. Each widget loads and fails on its own, so one
// slow query never blanks the page.
function Home() {
  const { user } = useAuth();
  const [month, setMonth] = useState(() => new Date());
  const recs = useRecommendationData();
  const summary = useHomeSummary();
  const plans = useHomePlans(month);

  const today = new Date();
  // Fixed per data load so deck scores don't drift between renders.
  const deckNow = useMemo(() => new Date(recs.dataUpdatedAt || Date.now()), [recs.dataUpdatedAt]);

  const recipesById = recs.data?.recipesById;
  const readinessById = recs.data?.readinessById;
  const entriesByDate = plans.data?.byDate;

  const readyCount = readinessById
    ? [...readinessById.values()].filter((r) => r.label === "ready_to_cook").length
    : null;

  const todaysPlanned = [...(entriesByDate?.get(formatDateKey(today)) ?? [])]
    .filter((e) => e.status === "planned")
    .sort((a, b) => {
      // Dinner is "the" meal of the day; otherwise slot order.
      if (a.meal_type === "dinner" && b.meal_type !== "dinner") return -1;
      if (b.meal_type === "dinner" && a.meal_type !== "dinner") return 1;
      return compareMealSlots(a.meal_type, b.meal_type);
    });
  const focusMeal = todaysPlanned[0]
    ? (recipesById?.get(todaysPlanned[0].recipe_id)?.title ?? null)
    : null;

  const recipes = useMemo(
    () => (recipesById ? [...recipesById.values()] : undefined),
    [recipesById],
  );
  const lastCooked = summary.data?.lastCooked;

  const todaysMeals = <TodaysMeals entriesByDate={entriesByDate} recipesById={recipesById} />;

  return (
    <div className="mx-auto flex max-w-[92rem] flex-col gap-5">
      <HomeHero quote={pickForDay(HOME_QUOTES, today) ?? HOME_QUOTES[0]} />

      <header className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-full border border-border/60 bg-background text-caramel shadow-[var(--shadow-soft)]">
          <House className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <p className="font-display text-3xl leading-tight text-coffee sm:text-4xl">My Kitchen</p>
          <p className="inline-flex items-center gap-1.5 text-sm text-cocoa/65">
            <Sparkles className="h-3.5 w-3.5 text-caramel" aria-hidden="true" />
            Plan a little. Cook with love. Enjoy every bite.
          </p>
        </div>
      </header>

      {(recs.error || summary.error || plans.error) && (
        <div className="rounded-xl border border-terracotta/40 bg-terracotta/5 p-3 text-sm text-terracotta">
          Part of your dashboard couldn't load. Refresh to try again.
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_18rem] 2xl:grid-cols-[14rem_minmax(0,1fr)_18rem]">
        {/* Main column */}
        <div className="flex min-w-0 flex-col gap-5 2xl:col-start-2 2xl:row-start-1">
          <GreetingCard
            greeting={greetingFor(today)}
            name={displayNameFrom(summary.data?.displayName, user?.email)}
            quote={pickForDay(MERI_TIPS, today, 5) ?? MERI_TIPS[0]}
            readyCount={readyCount}
            focusMeal={focusMeal}
          />
          <DeckMini data={recs.data} isLoading={recs.isLoading} now={deckNow} />
          {/* On narrow screens Today's meals comes right after the deck. */}
          <div className="xl:hidden">{todaysMeals}</div>
          <QuickNavTiles />
          <WeekPlanTable
            entriesByDate={entriesByDate}
            recipesById={recipesById}
            readinessById={readinessById}
          />
          <MonthCalendar
            month={month}
            onMonthChange={setMonth}
            entriesByDate={entriesByDate}
            recipesById={recipesById}
          />
        </div>

        {/* Right column */}
        <div className="flex min-w-0 flex-col gap-5 2xl:col-start-3 2xl:row-start-1">
          <div className="hidden xl:block">{todaysMeals}</div>
          <LastCookedCard
            lastCooked={lastCooked}
            recipe={lastCooked ? recipesById?.get(lastCooked.recipeId) : undefined}
          />
          <KitchenCheck
            attention={summary.data?.kitchenAttention}
            kitchenCount={summary.data?.kitchenCount}
          />
          <RecipeMoodBoard recipes={recipes} />
        </div>

        {/* Left column (below everything until 2xl) */}
        <div className="grid min-w-0 content-start gap-5 sm:grid-cols-2 xl:col-span-2 2xl:col-span-1 2xl:col-start-1 2xl:row-start-1 2xl:grid-cols-1">
          <QuickActions toBuyCount={summary.data?.toBuyCount ?? null} />
          <MeriTip tip={pickForDay(MERI_TIPS, today) ?? MERI_TIPS[0]} />
          <figure className="relative hidden overflow-hidden rounded-2xl border border-border/60 shadow-[var(--shadow-soft)] 2xl:block">
            <img
              src="/images/simmeri/vegetable-curry.jpg"
              alt=""
              loading="lazy"
              className="h-[26rem] w-full object-cover"
            />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-coffee/60 to-transparent p-4 font-hand text-xl text-cream">
              Slow down. Stir. Taste. ♡
            </figcaption>
          </figure>
        </div>
      </div>

      <HomeFooterBanner />
    </div>
  );
}
