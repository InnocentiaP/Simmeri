// Browser-only persistence for Tonight's Deck. One deck per calendar day,
// kept in sessionStorage (never the database), shared by the full deck page
// and the mini deck on Home so a skip or shortlist in one shows in the other.
import { formatDateKey } from "@/lib/date-range";
import { EMPTY_DECK, parseStoredDeck, type DeckState } from "./deck-state";

function deckKey(): string {
  return `simmeri:tonight-deck:${formatDateKey(new Date())}`;
}

// How many times the user pressed Shuffle today (part of the shuffle seed).
function shuffleKey(): string {
  return `simmeri:tonight-shuffle:${formatDateKey(new Date())}`;
}

export function loadDeck(): DeckState {
  try {
    return parseStoredDeck(window.sessionStorage.getItem(deckKey()));
  } catch {
    return EMPTY_DECK;
  }
}

export function saveDeck(deck: DeckState): void {
  try {
    window.sessionStorage.setItem(deckKey(), JSON.stringify(deck));
  } catch {
    // Storage unavailable (private mode etc.) — the deck still works in memory.
  }
}

export function loadShuffleCount(): number {
  try {
    const n = Number(window.sessionStorage.getItem(shuffleKey()));
    return Number.isInteger(n) && n > 0 ? n : 0;
  } catch {
    return 0;
  }
}

export function saveShuffleCount(count: number): void {
  try {
    window.sessionStorage.setItem(shuffleKey(), String(count));
  } catch {
    // Not critical: the shuffle just resets to today's default order.
  }
}

// The seed both deck views use, so they show recipes in the same order.
export function deckSeed(now: Date, shuffleCount: number): string {
  return `${formatDateKey(now)}:${shuffleCount}`;
}
