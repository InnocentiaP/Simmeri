// Pure helpers for the Home dashboard. No React or Supabase imports, so they
// are unit-testable with node --test.

export type WeekStart = 0 | 1; // 0 = Sunday, 1 = Monday

function atMidnight(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

// Every day shown on a month calendar: full weeks from the week containing
// the 1st through the week containing the last day (4–6 rows).
export function monthGridDays(month: Date, weekStartsOn: WeekStart = 1): Date[] {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const last = new Date(month.getFullYear(), month.getMonth() + 1, 0);
  const lead = (first.getDay() - weekStartsOn + 7) % 7;
  const trail = (weekStartsOn + 6 - last.getDay() + 7) % 7;
  const days: Date[] = [];
  for (let i = -lead; i < last.getDate() + trail; i++) {
    days.push(new Date(month.getFullYear(), month.getMonth(), 1 + i));
  }
  return days;
}

// Days since a fixed epoch in local time, so "today's pick" changes at local
// midnight and is the same on every reload that day.
function localDayNumber(date: Date): number {
  const d = atMidnight(date);
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000);
}

export function pickForDay<T>(items: readonly T[], date: Date, salt = 0): T | undefined {
  if (items.length === 0) return undefined;
  const n = localDayNumber(date) + salt;
  return items[((n % items.length) + items.length) % items.length];
}

export function greetingFor(date: Date): string {
  const h = date.getHours();
  if (h < 5) return "Hello";
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

// Profile name if set, else the part of the email before "@", capitalised.
export function displayNameFrom(
  profileName: string | null | undefined,
  email: string | null | undefined,
): string | null {
  const name = profileName?.trim();
  if (name) return name;
  const local = email
    ?.split("@")[0]
    ?.replace(/[._-]+/g, " ")
    .trim();
  if (!local) return null;
  return local.charAt(0).toUpperCase() + local.slice(1);
}

export type KitchenStatus = "available" | "running_low" | "out_of_stock" | "unknown";

const ATTENTION_ORDER: Record<string, number> = { running_low: 0, out_of_stock: 1, unknown: 2 };

// Kitchen items worth a glance: running low first, then out of stock, then
// unknown; alphabetical within each group.
export function kitchenAttention<T extends { ingredient_name: string; status: string }>(
  items: readonly T[],
  limit = 6,
): { items: T[]; total: number } {
  const flagged = items
    .filter((i) => i.status in ATTENTION_ORDER)
    .sort(
      (a, b) =>
        ATTENTION_ORDER[a.status] - ATTENTION_ORDER[b.status] ||
        a.ingredient_name.localeCompare(b.ingredient_name),
    );
  return { items: flagged.slice(0, limit), total: flagged.length };
}

// Daily line from Meri on Home ("today's affirmation" in a cozy kitchen voice).
export const MERI_TIPS: readonly string[] = [
  "A simple meal made with care is still a beautiful meal.",
  "Cook the thing that sounds comforting. That's the whole plan.",
  "Leftovers are just tomorrow's head start.",
  "Taste as you go — your tongue knows more than the recipe.",
  "One pan nights count. Rest is part of cooking too.",
  "Use what's running low first; your kitchen will thank you.",
  "Every recipe you save is a little gift to future you.",
  "Messy counters mean something good happened here.",
  "Not every dinner needs to be new. Old favorites are favorites for a reason.",
  "Plan one meal ahead today and tomorrow feels lighter.",
  "Salt, acid, warmth — and a little patience.",
  "Small progress in the kitchen is still progress.",
];

export const HOME_QUOTES: readonly string[] = [
  "Good food doesn't need a perfect kitchen — just a little time and love.",
  "You're allowed to keep it simple and still make it special.",
  "Cook what you love, with what you have.",
  "The best meals are the ones you actually make.",
];
