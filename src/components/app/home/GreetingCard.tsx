import { Link } from "@tanstack/react-router";
import { CalendarDays, ChefHat, Heart } from "lucide-react";

interface GreetingCardProps {
  greeting: string;
  name: string | null;
  quote: string;
  readyCount: number | null;
  // Title of today's first planned meal, if any.
  focusMeal: string | null;
}

// "Hello there" card: photo, greeting, Meri's line of the day, and three chips.
export function GreetingCard({ greeting, name, quote, readyCount, focusMeal }: GreetingCardProps) {
  const today = new Date();
  return (
    <section
      aria-label="Today"
      className="grid overflow-hidden rounded-2xl border border-border/60 bg-background/85 shadow-[var(--shadow-soft)] sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"
    >
      <img
        src="/images/simmeri/saved-recipe-kitchen.jpg"
        alt=""
        className="h-36 w-full object-cover sm:h-full"
      />
      <div className="flex flex-col justify-center p-5">
        <h1 className="font-display text-2xl text-coffee sm:text-[1.7rem]">
          {greeting}
          {name ? `, ${name}` : ""}! <span className="text-caramel">♡</span>
        </h1>
        <p className="mt-2 font-hand text-xl leading-snug text-cocoa/85">“{quote}”</p>
        <p className="mt-0.5 text-xs text-cocoa/55">— Meri</p>

        <div className="mt-4 grid grid-cols-1 gap-2 text-xs sm:grid-cols-3">
          <Chip
            icon={<CalendarDays className="h-3.5 w-3.5" />}
            label={today.toLocaleDateString(undefined, { weekday: "long" })}
          >
            {today.toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </Chip>
          <Chip icon={<ChefHat className="h-3.5 w-3.5" />} label="Ready to cook">
            {readyCount == null ? "…" : `${readyCount} ${readyCount === 1 ? "recipe" : "recipes"}`}
          </Chip>
          <Chip icon={<Heart className="h-3.5 w-3.5 text-terracotta" />} label="Focus of the day">
            {focusMeal ? (
              <span className="line-clamp-1">{focusMeal}</span>
            ) : (
              <Link to="/app/tonight" className="underline underline-offset-2 hover:text-coffee">
                Pick tonight's dinner
              </Link>
            )}
          </Chip>
        </div>
      </div>
    </section>
  );
}

function Chip({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-border/60 bg-cream/60 px-3 py-2">
      <p className="inline-flex items-center gap-1.5 text-cocoa/70">
        <span className="text-caramel">{icon}</span>
        {label}
      </p>
      <div className="mt-0.5 font-medium text-cocoa">{children}</div>
    </div>
  );
}
