import { describe, expect, it } from 'vitest';

import {
  createSession,
  currentCardId,
  hide,
  isFinished,
  move,
  recordVerdict,
  reveal,
  storageKey,
  summary,
  verdictToStatus,
  type FlashcardSession,
} from '@/lib/flashcard-session';

const deck = ['a', 'b', 'c'] as const;

function answered(session: FlashcardSession): FlashcardSession {
  let s = session;
  for (let i = 0; i < session.cardIds.length; i += 1) {
    s = recordVerdict(s, 'sabia');
  }
  return s;
}

describe('storageKey', () => {
  it('names one card under its deck', () => {
    expect(storageKey('scd-type-2', 'f01')).toBe('card:scd-type-2:f01');
  });
});

describe('verdictToStatus', () => {
  it('maps sabia to done and revisar to todo', () => {
    expect(verdictToStatus('sabia')).toBe('done');
    expect(verdictToStatus('revisar')).toBe('todo');
  });
});

describe('createSession', () => {
  it('starts at the first card, unrevealed, nothing answered', () => {
    const session = createSession(deck);
    expect(session.index).toBe(0);
    expect(session.revealed).toBe(false);
    expect(session.verdicts).toEqual({});
    expect(isFinished(session)).toBe(false);
    expect(currentCardId(session)).toBe('a');
  });

  it('seeds an in-progress session at the first unanswered card', () => {
    const session = createSession(deck, { a: 'sabia' });
    expect(session.index).toBe(1);
    expect(currentCardId(session)).toBe('b');
    expect(isFinished(session)).toBe(false);
  });

  it('seeds a fully answered session as finished', () => {
    const session = createSession(deck, { a: 'sabia', b: 'revisar', c: 'sabia' });
    expect(session.index).toBe(3);
    expect(isFinished(session)).toBe(true);
  });

  it('finishes an empty deck immediately', () => {
    const session = createSession([]);
    expect(isFinished(session)).toBe(true);
    expect(summary(session).total).toBe(0);
  });
});

describe('reveal / hide', () => {
  it('reveals the back and hides it again', () => {
    const session = createSession(deck);
    const revealed = reveal(session);
    expect(revealed.revealed).toBe(true);
    expect(hide(revealed).revealed).toBe(false);
  });

  it('does not reveal a finished session', () => {
    const session = answered(createSession(deck));
    expect(reveal(session).revealed).toBe(false);
  });
});

describe('recordVerdict', () => {
  it('records the verdict and advances to the next unanswered card', () => {
    const session = recordVerdict(createSession(deck), 'sabia');
    expect(session.verdicts).toEqual({ a: 'sabia' });
    expect(session.index).toBe(1);
    expect(session.revealed).toBe(false);
    expect(currentCardId(session)).toBe('b');
  });

  it('wraps to earlier unanswered cards when reached from the end', () => {
    let session = createSession(deck);
    session = recordVerdict(session, 'sabia'); // a
    session = recordVerdict(session, 'sabia'); // b
    session = move(session, 0); // still on c
    expect(currentCardId(session)).toBe('c');
    // Answer c, which is the only card left.
    const done = recordVerdict(session, 'revisar');
    expect(done.verdicts).toEqual({ a: 'sabia', b: 'sabia', c: 'revisar' });
    expect(isFinished(done)).toBe(true);
  });

  it('overwrites a previous verdict when a card is re-answered', () => {
    let session = recordVerdict(createSession(deck), 'revisar');
    // Move back to card a and re-answer it.
    session = move(session, -1);
    expect(currentCardId(session)).toBe('a');
    const updated = recordVerdict(session, 'sabia');
    expect(updated.verdicts.a).toBe('sabia');
  });

  it('finishes after the last card is answered', () => {
    const session = answered(createSession(deck));
    expect(isFinished(session)).toBe(true);
    expect(session.index).toBe(deck.length);
  });
});

describe('move', () => {
  it('wraps forward and backward and resets the reveal', () => {
    let session = reveal(createSession(deck));
    session = move(session, 1);
    expect(session.index).toBe(1);
    expect(session.revealed).toBe(false);
    session = move(session, -1);
    expect(session.index).toBe(0);
  });

  it('does nothing on an empty deck', () => {
    const session = move(createSession([]), 1);
    expect(session.index).toBe(0);
  });
});

describe('summary', () => {
  it('counts sabia and revisar separately', () => {
    const session = createSession(deck, { a: 'sabia', b: 'revisar' });
    expect(summary(session)).toEqual({
      total: 3,
      sabia: 1,
      revisar: 1,
      answered: 2,
      remaining: 1,
    });
  });

  it('reports zeroes for a fresh session', () => {
    expect(summary(createSession(deck))).toEqual({
      total: 3,
      sabia: 0,
      revisar: 0,
      answered: 0,
      remaining: 3,
    });
  });
});
