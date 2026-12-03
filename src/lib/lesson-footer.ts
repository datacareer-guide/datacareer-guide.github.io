/**
 * The rule for the one action at the bottom of a lesson. It lives here, apart
 * from the component, because the rule is what broke twice: the quiz comes
 * first, the next lesson after it, and the course page only when there is no
 * next lesson at all.
 */

export type FooterAction =
  | { kind: 'waiting' }
  | { kind: 'takeQuiz'; href: string }
  | { kind: 'next'; href: string }
  | { kind: 'end'; href: string }
  | { kind: 'none' };

export interface FooterState {
  /** Whether the lesson (its quiz) is already done. */
  done: boolean;
  /** 'quiz' when the reader is on the quiz step itself. */
  variant: 'lesson' | 'quiz';
  /** The quiz step, when the lesson has a quiz. */
  quizHref: string | null;
  nextHref: string | null;
  endHref: string | null;
}

export function primaryAction(state: FooterState): FooterAction {
  const { done, variant, quizHref, nextHref, endHref } = state;

  if (!done) {
    if (variant === 'quiz') return { kind: 'waiting' };
    if (quizHref) return { kind: 'takeQuiz', href: quizHref };
  }

  if (nextHref) return { kind: 'next', href: nextHref };
  if (endHref) return { kind: 'end', href: endHref };
  return { kind: 'none' };
}

/** The quiz stays reachable once it is done, to sit it again. */
export function showsRetake(state: FooterState): boolean {
  return state.done && state.quizHref !== null;
}
