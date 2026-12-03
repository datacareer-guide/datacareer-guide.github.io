/**
 * Flashcard session state machine.
 *
 * A session is one pass over a deck: reveal the back, choose a verdict, move
 * on. This module is a pure function of its inputs — no Svelte, no storage —
 * so the component only renders it and Vitest can exercise every transition.
 * Verdicts land in the existing study store under `card:<studyId>:<cardId>`.
 */

import type { NodeStatus } from './study-store';

export type Verdict = 'sabia' | 'revisar';

export interface FlashcardSession {
  /** Ordered card ids; the deck's pass order. */
  cardIds: readonly string[];
  /** Index of the card in front of the reader; `cardIds.length` once finished. */
  index: number;
  /** Whether the current card's back is visible. */
  revealed: boolean;
  /** cardId -> verdict, only for cards already answered. */
  verdicts: Readonly<Record<string, Verdict>>;
}

export interface SessionSummary {
  total: number;
  sabia: number;
  revisar: number;
  answered: number;
  remaining: number;
}

/** Storage key under which one card's verdict is recorded. */
export function storageKey(studyId: string, cardId: string): string {
  return `card:${studyId}:${cardId}`;
}

/** The study-store status a verdict maps onto. */
export function verdictToStatus(verdict: Verdict): NodeStatus {
  return verdict === 'sabia' ? 'done' : 'todo';
}

function firstUnansweredIndex(
  cardIds: readonly string[],
  verdicts: Readonly<Record<string, Verdict>>,
): number {
  for (let i = 0; i < cardIds.length; i += 1) {
    if (verdicts[cardIds[i]] === undefined) return i;
  }
  return cardIds.length;
}

function nextUnansweredIndex(
  cardIds: readonly string[],
  verdicts: Readonly<Record<string, Verdict>>,
  from: number,
): number {
  const n = cardIds.length;
  for (let step = 1; step <= n; step += 1) {
    const index = (from + step) % n;
    if (verdicts[cardIds[index]] === undefined) return index;
  }
  return n;
}

/**
 * A fresh pass. `initialVerdicts` seeds an in-progress or already-finished
 * session (used by Storybook to render the finished state without driving
 * the UI); the starting index is the first unanswered card.
 */
export function createSession(
  cardIds: readonly string[],
  initialVerdicts: Readonly<Record<string, Verdict>> = {},
): FlashcardSession {
  const verdicts: Record<string, Verdict> = { ...initialVerdicts };
  return {
    cardIds: [...cardIds],
    index: firstUnansweredIndex(cardIds, verdicts),
    revealed: false,
    verdicts,
  };
}

export function isFinished(session: FlashcardSession): boolean {
  return session.cardIds.length === 0 || session.index >= session.cardIds.length;
}

export function currentCardId(session: FlashcardSession): string | undefined {
  return session.cardIds[session.index];
}

export function reveal(session: FlashcardSession): FlashcardSession {
  if (isFinished(session)) return session;
  return { ...session, revealed: true };
}

export function hide(session: FlashcardSession): FlashcardSession {
  return { ...session, revealed: false };
}

/**
 * Records the verdict for the card in front of the reader and advances to the
 * next unanswered card (wrapping), or to the end when every card is answered.
 */
export function recordVerdict(
  session: FlashcardSession,
  verdict: Verdict,
): FlashcardSession {
  if (isFinished(session)) return session;
  const cardId = session.cardIds[session.index];
  const verdicts = { ...session.verdicts, [cardId]: verdict };
  const index = nextUnansweredIndex(session.cardIds, verdicts, session.index);
  return { ...session, verdicts, index, revealed: false };
}

/** Moves between cards; the revealed flag resets so a moved-to card shows its front. */
export function move(session: FlashcardSession, delta: number): FlashcardSession {
  const n = session.cardIds.length;
  if (n === 0) return session;
  const index = ((session.index + delta) % n + n) % n;
  return { ...session, index, revealed: false };
}

export function summary(session: FlashcardSession): SessionSummary {
  let sabia = 0;
  let revisar = 0;
  for (const cardId of session.cardIds) {
    if (session.verdicts[cardId] === 'sabia') sabia += 1;
    else if (session.verdicts[cardId] === 'revisar') revisar += 1;
  }
  const answered = sabia + revisar;
  return {
    total: session.cardIds.length,
    sabia,
    revisar,
    answered,
    remaining: session.cardIds.length - answered,
  };
}
