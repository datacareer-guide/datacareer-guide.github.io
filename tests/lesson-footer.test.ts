import { describe, expect, it } from 'vitest';

import { primaryAction, showsRetake } from '../src/lib/lesson-footer';

const base = {
  done: false,
  variant: 'lesson' as const,
  quizHref: '/lessons/a/quiz',
  nextHref: '/lessons/b',
  endHref: '/courses/c',
};

describe('the one action at the bottom of a lesson', () => {
  it('sends the reader to the quiz before anything else', () => {
    expect(primaryAction(base)).toEqual({ kind: 'takeQuiz', href: '/lessons/a/quiz' });
  });

  it('sends them to the next lesson once the quiz is done', () => {
    expect(primaryAction({ ...base, done: true })).toEqual({ kind: 'next', href: '/lessons/b' });
  });

  it('offers nothing to advance on the quiz step while it is unanswered', () => {
    expect(primaryAction({ ...base, variant: 'quiz' })).toEqual({ kind: 'waiting' });
  });

  it('sends them to the next lesson from the quiz step once it is answered', () => {
    expect(primaryAction({ ...base, variant: 'quiz', done: true })).toEqual({
      kind: 'next',
      href: '/lessons/b',
    });
  });

  it('opens the course page only on the last lesson of the course', () => {
    expect(primaryAction({ ...base, done: true, nextHref: null })).toEqual({
      kind: 'end',
      href: '/courses/c',
    });
  });

  it('takes a lesson with no quiz straight on', () => {
    expect(primaryAction({ ...base, quizHref: null })).toEqual({ kind: 'next', href: '/lessons/b' });
  });

  it('keeps the retake reachable once the quiz is done', () => {
    expect(showsRetake({ ...base, done: true })).toBe(true);
    expect(showsRetake(base)).toBe(false);
  });
});
