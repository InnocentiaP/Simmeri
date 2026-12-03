import { Link } from "@tanstack/react-router";
import {
  BookOpen,
  CalendarDays,
  Download,
  FolderOpen,
  Heart,
  LayoutGrid,
  Plus,
  Refrigerator,
  ShoppingCart,
  Sparkles,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { Panel } from "./Panel";

const IMG = "/images/simmeri";

const TILES: { to: string; label: string; icon: LucideIcon; image: string }[] = [
  {
    to: "/app/tonight",
    label: "Tonight's Deck",
    icon: Sparkles,
    image: "family-favorite-dinner.jpg",
  },
  { to: "/app/recipes", label: "My Recipes", icon: BookOpen, image: "saved-recipe-kitchen.jpg" },
  {
    to: "/app/planner",
    label: "Meal Plan",
    icon: CalendarDays,
    image: "weekly-grocery-planning.jpg",
  },
  { to: "/app/kitchen", label: "Kitchen", icon: Refrigerator, image: "full-fridge-no-ideas.jpg" },
  {
    to: "/app/shopping",
    label: "Shopping",
    icon: ShoppingCart,
    image: "crispy-tofu-rice-bowl.jpg",
  },
  {
    to: "/app/collections",
    label: "Collections",
    icon: FolderOpen,
    image: "roasted-tomato-soup.jpg",
  },
  { to: "/app/recipes/import", label: "Import", icon: Download, image: "miso-noodle-soup.jpg" },
  { to: "/app/recipes/new", label: "Add Recipe", icon: Plus, image: "banana-oat-pancakes.jpg" },
];

// Photo tiles to every part of the app.
export function QuickNavTiles() {
  return (
    <Panel title="Quick navigation" icon={LayoutGrid}>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {TILES.map(({ to, label, icon: Icon, image }) => (
          <li key={to}>
            <Link
              to={to as never}
              className="group block overflow-hidden rounded-xl border border-border/60 bg-background transition hover:shadow-[var(--shadow-soft)]"
            >
              <img
                src={`${IMG}/${image}`}
                alt=""
                loading="lazy"
                className="aspect-[4/3] w-full object-cover transition duration-300 group-hover:scale-[1.03]"
              />
              <span className="flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium text-cocoa">
                <Icon className="h-3.5 w-3.5 text-caramel" aria-hidden="true" />
                {label}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

// Shortcuts to the most common "add something" actions.
export function QuickActions({ toBuyCount }: { toBuyCount: number | null }) {
  const actions: { to: string; label: string; icon: LucideIcon; hint?: string }[] = [
    { to: "/app/recipes/new", label: "New recipe", icon: Plus },
    { to: "/app/recipes/import", label: "Import a recipe", icon: Download },
    { to: "/app/kitchen", label: "Update kitchen", icon: Refrigerator },
    { to: "/app/planner", label: "Plan a meal", icon: CalendarDays },
    {
      to: "/app/shopping",
      label: "Shopping list",
      icon: ShoppingCart,
      hint: toBuyCount ? `${toBuyCount} to buy` : undefined,
    },
    { to: "/app/tonight", label: "Help me decide", icon: Sparkles },
  ];
  return (
    <Panel title="Quick actions" icon={Zap}>
      <ul className="flex flex-col gap-2">
        {actions.map(({ to, label, icon: Icon, hint }) => (
          <li key={label}>
            <Link
              to={to as never}
              className="flex items-center gap-2.5 rounded-xl border border-border/60 bg-cream/50 px-3 py-2 text-xs font-medium text-cocoa transition hover:bg-cream-deep/50"
            >
              <Icon className="h-3.5 w-3.5 text-caramel" aria-hidden="true" />
              <span className="flex-1">{label}</span>
              {hint && <span className="text-[11px] font-normal text-terracotta">{hint}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

// Meri's line of the day.
export function MeriTip({ tip }: { tip: string }) {
  return (
    <Panel title="Meri's tip of the day" icon={Sparkles}>
      <div className="flex flex-col items-center px-2 pb-1 text-center">
        <img
          src="/images/simmeri/meri-head.png"
          alt=""
          loading="lazy"
          className="mb-2 h-14 w-auto"
        />
        <p className="font-display text-[0.95rem] leading-relaxed text-cocoa">{tip}</p>
        <Heart className="mt-3 h-5 w-5 text-caramel" aria-hidden="true" />
      </div>
    </Panel>
  );
}
