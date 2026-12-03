import type { ReactNode } from "react";
import { motion, useMotionValue, useTransform, type PanInfo } from "motion/react";
import type { DeckDecision } from "@/lib/recommendations/deck-state";

const SWIPE_DISTANCE = 110;
const SWIPE_VELOCITY = 500;

export interface SwipeCardProps {
  title: string;
  reduceMotion: boolean;
  onSwipe: (decision: DeckDecision) => void;
  children: ReactNode;
}

// The draggable top card. Swiping is an optional shortcut — every action is
// also a visible button and a keyboard key — and drag still works with
// reduced motion, just without tilt or fly-out animation.
export function SwipeCard({ title, reduceMotion, onSwipe, children }: SwipeCardProps) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 220], [-10, 10]);
  const skipHint = useTransform(x, [-SWIPE_DISTANCE, -24], [1, 0]);
  const shortlistHint = useTransform(x, [24, SWIPE_DISTANCE], [0, 1]);

  const transition = reduceMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 320, damping: 30 };
  const variants = {
    enter: { opacity: 0, scale: reduceMotion ? 1 : 0.96, y: reduceMotion ? 0 : 10 },
    center: { opacity: 1, scale: 1, y: 0, transition },
    exit: (direction: 1 | -1) =>
      reduceMotion
        ? { opacity: 0, transition: { duration: 0 } }
        : {
            x: direction * 520,
            rotate: direction * 14,
            opacity: 0,
            transition: { duration: 0.28 },
          },
  };

  function handleDragEnd(_: unknown, info: PanInfo) {
    if (info.offset.x > SWIPE_DISTANCE || info.velocity.x > SWIPE_VELOCITY) onSwipe("shortlist");
    else if (info.offset.x < -SWIPE_DISTANCE || info.velocity.x < -SWIPE_VELOCITY) onSwipe("skip");
  }

  return (
    <motion.article
      aria-label={title}
      variants={variants}
      initial="enter"
      animate="center"
      exit="exit"
      drag="x"
      dragSnapToOrigin
      dragElastic={0.7}
      onDragEnd={handleDragEnd}
      style={{ x, rotate: reduceMotion ? 0 : rotate }}
      className="relative z-10 cursor-grab touch-pan-y select-none overflow-hidden rounded-[28px] bg-background text-coffee shadow-[var(--shadow-cozy)] active:cursor-grabbing"
    >
      <motion.span
        aria-hidden="true"
        style={{ opacity: skipHint }}
        className="pointer-events-none absolute right-4 top-16 z-20 -rotate-6 rounded-xl border-2 border-cocoa bg-background/90 px-3 py-1 font-display text-lg font-semibold text-cocoa"
      >
        Skip
      </motion.span>
      <motion.span
        aria-hidden="true"
        style={{ opacity: shortlistHint }}
        className="pointer-events-none absolute left-4 top-16 z-20 rotate-6 rounded-xl border-2 border-terracotta bg-background/90 px-3 py-1 font-display text-lg font-semibold text-terracotta"
      >
        Shortlist ♥
      </motion.span>
      {children}
    </motion.article>
  );
}
