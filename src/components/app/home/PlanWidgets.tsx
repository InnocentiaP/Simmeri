import { Link } from "@tanstack/react-router";
import {
  CalendarDays,
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  Plus,
  Utensils,
} from "lucide-react";
import type { MealPlanEntry, Recipe } from "@/lib/api";
import { addDays, compareMealSlots, formatDateKey } from "@/lib/date-range";
import { monthGridDays } from "@/lib/home-dashboard";
import { readinessDisplay, readinessTone, type ReadinessResult } from "@/lib/readiness";
import { RecipeCoverImage } from "@/components/app/RecipeCoverImage";
import { Panel } from "./Panel";

type EntriesByDate = Map<string, MealPlanEntry[]>;

const SLOT_LABEL: Record<string, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
  snack: "Snack",
  other: "Other",
};

const SLOT_TONE: Record<string, string> = {
  breakfast: "bg-caramel/15 text-cocoa",
  lunch: "bg-sage/30 text-olive-deep",
  dinner: "bg-terracotta/15 text-terracotta",
  snack: "bg-cream-deep text-cocoa",
  other: "bg-cocoa/10 text-cocoa",
};

function slotLabel(slot: string) {
  return SLOT_LABEL[slot] ?? slot;
}

function sortEntries(entries: readonly MealPlanEntry[]) {
  return [...entries].sort(
    (a, b) => compareMealSlots(a.meal_type, b.meal_type) || a.position - b.position,
  );
}

// ─── Today's meals ──────────────────────────────────────────────────────────

const TODAY_SLOTS = ["breakfast", "lunch", "dinner", "snack"] as const;

export function TodaysMeals({
  entriesByDate,
  recipesById,
}: {
  entriesByDate: EntriesByDate | undefined;
  recipesById: Map<string, Recipe> | undefined;
}) {
  const todayKey = formatDateKey(new Date());
  const entries = entriesByDate?.get(todayKey) ?? [];

  return (
    <Panel
      title="Today's meals"
      icon={Utensils}
      action={
        <Link
          to="/app/planner"
          search={{ view: "day", date: todayKey }}
          className="text-[11px] font-medium text-cocoa/70 hover:text-cocoa"
        >
          Open day
        </Link>
      }
    >
      <ul className="flex flex-col divide-y divide-border/50">
        {TODAY_SLOTS.map((slot) => {
          const inSlot = sortEntries(entries.filter((e) => e.meal_type === slot));
          const first = inSlot[0];
          const recipe = first ? recipesById?.get(first.recipe_id) : undefined;
          return (
            <li key={slot} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-coffee">{slotLabel(slot)}</p>
                {first ? (
                  <Link
                    to="/app/recipes/$recipeId"
                    params={{ recipeId: first.recipe_id }}
                    className="mt-0.5 line-clamp-2 text-xs text-cocoa/80 hover:underline"
                  >
                    {recipe?.title ?? "Recipe unavailable"}
                    {first.status === "cooked" && " · cooked ✓"}
                    {inSlot.length > 1 && ` +${inSlot.length - 1} more`}
                  </Link>
                ) : (
                  <Link
                    to="/app/planner"
                    search={{ view: "day", date: todayKey }}
                    className="mt-0.5 inline-flex items-center gap-1 text-xs text-cocoa/50 hover:text-cocoa"
                  >
                    <Plus className="h-3 w-3" aria-hidden="true" /> Plan{" "}
                    {slotLabel(slot).toLowerCase()}
                  </Link>
                )}
              </div>
              {first && (
                <RecipeCoverImage
                  bucket={recipe?.cover_storage_bucket ?? null}
                  path={recipe?.cover_storage_path ?? null}
                  alt=""
                  className="h-14 w-14 shrink-0 rounded-xl"
                />
              )}
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

// ─── This week ──────────────────────────────────────────────────────────────

export function WeekPlanTable({
  entriesByDate,
  recipesById,
  readinessById,
}: {
  entriesByDate: EntriesByDate | undefined;
  recipesById: Map<string, Recipe> | undefined;
  readinessById: Map<string, ReadinessResult> | undefined;
}) {
  const today = new Date();
  const rows: { date: Date; entry: MealPlanEntry }[] = [];
  for (let i = 0; i < 7; i++) {
    const date = addDays(today, i);
    for (const entry of sortEntries(entriesByDate?.get(formatDateKey(date)) ?? [])) {
      if (entry.status === "planned") rows.push({ date, entry });
    }
  }
  const shown = rows.slice(0, 8);

  return (
    <Panel
      title="Coming up this week"
      icon={CalendarRange}
      action={
        <Link
          to="/app/planner"
          search={{ view: "week" }}
          className="text-[11px] font-medium text-cocoa/70 hover:text-cocoa"
        >
          Week view
        </Link>
      }
    >
      {shown.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border bg-cream/40 p-4 text-center text-sm text-cocoa/70">
          Nothing planned for the next 7 days.{" "}
          <Link to="/app/tonight" className="text-olive-deep underline">
            Swipe the deck
          </Link>{" "}
          and use “Plan a day”.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border/50">
          <table className="w-full min-w-[26rem] text-left text-xs">
            <thead className="bg-cream/70 text-cocoa/70">
              <tr>
                <th scope="col" className="px-3 py-2 font-medium">
                  Date
                </th>
                <th scope="col" className="px-3 py-2 font-medium">
                  Meal
                </th>
                <th scope="col" className="px-3 py-2 font-medium">
                  Slot
                </th>
                <th scope="col" className="px-3 py-2 font-medium">
                  Kitchen
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {shown.map(({ date, entry }) => {
                const recipe = recipesById?.get(entry.recipe_id);
                const readiness = readinessById?.get(entry.recipe_id);
                return (
                  <tr key={entry.id} className="text-cocoa">
                    <td className="whitespace-nowrap px-3 py-2">
                      {date.toLocaleDateString(undefined, {
                        weekday: "short",
                        day: "numeric",
                        month: "short",
                      })}
                    </td>
                    <td className="px-3 py-2">
                      <Link
                        to="/app/recipes/$recipeId"
                        params={{ recipeId: entry.recipe_id }}
                        className="line-clamp-1 hover:underline"
                      >
                        {recipe?.title ?? "Recipe unavailable"}
                      </Link>
                    </td>
                    <td className="px-3 py-2">
                      <span
                        className={`rounded-md px-2 py-0.5 ${SLOT_TONE[entry.meal_type] ?? SLOT_TONE.other}`}
                      >
                        {slotLabel(entry.meal_type)}
                      </span>
                    </td>
                    <td className="px-3 py-2">
                      {readiness && (
                        <span
                          className={`whitespace-nowrap rounded-md border px-2 py-0.5 ${readinessTone(readiness.label)}`}
                        >
                          {readinessDisplay(readiness.label)}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {rows.length > shown.length && (
        <p className="mt-2 text-right text-[11px] text-cocoa/60">
          +{rows.length - shown.length} more in the planner
        </p>
      )}
    </Panel>
  );
}

// ─── Month calendar ─────────────────────────────────────────────────────────

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function MonthCalendar({
  month,
  onMonthChange,
  entriesByDate,
  recipesById,
}: {
  month: Date;
  onMonthChange: (month: Date) => void;
  entriesByDate: EntriesByDate | undefined;
  recipesById: Map<string, Recipe> | undefined;
}) {
  const days = monthGridDays(month);
  const todayKey = formatDateKey(new Date());
  const shift = (delta: number) =>
    onMonthChange(new Date(month.getFullYear(), month.getMonth() + delta, 1));

  return (
    <Panel
      title="Monthly meal calendar"
      icon={CalendarDays}
      action={
        <div className="flex items-center gap-1 text-xs text-cocoa">
          <button
            type="button"
            onClick={() => shift(-1)}
            aria-label="Previous month"
            className="rounded-full p-1 hover:bg-cream-deep/50"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onMonthChange(new Date())}
            className="rounded-full px-2 py-0.5 hover:bg-cream-deep/50"
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => shift(1)}
            aria-label="Next month"
            className="rounded-full p-1 hover:bg-cream-deep/50"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      }
    >
      <p className="mb-2 text-sm font-medium text-coffee">
        {month.toLocaleDateString(undefined, { month: "long", year: "numeric" })}
      </p>
      <div className="grid grid-cols-7 text-center text-[11px] text-cocoa/60" aria-hidden="true">
        {WEEKDAYS.map((d) => (
          <div key={d} className="pb-1.5">
            <span className="sm:hidden">{d[0]}</span>
            <span className="hidden sm:inline">{d}</span>
          </div>
        ))}
      </div>
      <ol className="grid grid-cols-7 overflow-hidden rounded-xl border border-border/50 bg-border/40 [gap:1px]">
        {days.map((day) => {
          const key = formatDateKey(day);
          const inMonth = day.getMonth() === month.getMonth();
          const isToday = key === todayKey;
          const entries = sortEntries(entriesByDate?.get(key) ?? []);
          const label = `${day.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}: ${
            entries.length === 0
              ? "nothing planned"
              : entries.map((e) => recipesById?.get(e.recipe_id)?.title ?? "recipe").join(", ")
          }`;
          return (
            <li key={key} className={inMonth ? "bg-background" : "bg-cream/50"}>
              <Link
                to="/app/planner"
                search={{ view: "day", date: key }}
                aria-label={label}
                className="flex h-full min-h-14 flex-col p-1 hover:bg-cream-deep/30 sm:min-h-[4.75rem] sm:p-1.5"
              >
                <span
                  className={`ml-auto flex h-6 w-6 items-center justify-center rounded-full text-[11px] ${
                    isToday
                      ? "bg-caramel font-semibold text-cream"
                      : inMonth
                        ? "text-cocoa"
                        : "text-cocoa/35"
                  }`}
                >
                  {day.getDate()}
                </span>
                {entries.length > 0 && (
                  <>
                    {/* Dots on phones, titles from sm up. */}
                    <span
                      className="mt-auto flex justify-center gap-0.5 sm:hidden"
                      aria-hidden="true"
                    >
                      {entries.slice(0, 3).map((e) => (
                        <span key={e.id} className="h-1.5 w-1.5 rounded-full bg-terracotta/70" />
                      ))}
                    </span>
                    <span className="mt-0.5 hidden flex-col gap-0.5 sm:flex" aria-hidden="true">
                      {entries.slice(0, 2).map((e) => (
                        <span
                          key={e.id}
                          className={`line-clamp-1 rounded px-1 text-left text-[10px] leading-tight ${
                            SLOT_TONE[e.meal_type] ?? SLOT_TONE.other
                          } ${e.status === "cooked" ? "opacity-60" : ""}`}
                        >
                          {recipesById?.get(e.recipe_id)?.title ?? "Recipe"}
                        </span>
                      ))}
                      {entries.length > 2 && (
                        <span className="text-left text-[10px] text-cocoa/60">
                          +{entries.length - 2} more
                        </span>
                      )}
                    </span>
                  </>
                )}
              </Link>
            </li>
          );
        })}
      </ol>
    </Panel>
  );
}
