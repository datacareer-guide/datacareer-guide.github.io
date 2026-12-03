/**
 * Grades a mock exam (simulado) against its domains and the vendor's cut score.
 *
 * Pure and framework-free: it takes the exam's domains, the questions (each
 * carrying the domain it belongs to), the answers the reader picked, and the
 * vendor's published cut score, then returns the totals plus a per-domain
 * breakdown. Nothing here reads Astro, Svelte or the content layer, so it is
 * testable in plain Node.
 */

export type Verdict = 'pass' | 'fail' | 'unknown';

/** One exam domain, by id; the breakdown preserves the exam's own order. */
export interface ExamDomain {
  id: string;
}

/** A question reduced to what grading needs. */
export interface ExamQuestion {
  id: string;
  /** The domain this question belongs to. */
  domainId: string;
  /** The correct answer ids; the order never matters. */
  answers: string[];
}

export interface DomainScore {
  domainId: string;
  correct: number;
  total: number;
  /** Percentage of the domain's questions answered right, 0-100. */
  percent: number;
}

export interface ExamResult {
  totalCorrect: number;
  total: number;
  percent: number;
  domains: DomainScore[];
  verdict: Verdict;
}

export interface ExamOptions {
  /** The vendor's published cut score, on the vendor's own scale. */
  passScore?: number;
  /** The denominator of that scale; omit when `passScore` is already a percentage. */
  passScoreScale?: number;
}

function sameSet(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const sortedA = [...a].sort();
  const sortedB = [...b].sort();
  return sortedA.every((value, index) => value === sortedB[index]);
}

/** `answers` is always an array; a question the reader skipped is an empty one. */
function isRight(question: ExamQuestion, picked: Record<string, readonly string[]>): boolean {
  return sameSet(picked[question.id] ?? [], question.answers);
}

function percentOf(correct: number, total: number): number {
  return total === 0 ? 0 : Math.round((correct / total) * 100);
}

function resolveVerdict(totalCorrect: number, total: number, options: ExamOptions): Verdict {
  // The vendor publishes no cut score: do not invent one.
  if (options.passScore === undefined || options.passScore === null) return 'unknown';
  // Nothing answered is not a judgement either way.
  if (total === 0) return 'unknown';
  const scale = options.passScoreScale ?? 100;
  if (scale <= 0) return 'unknown';
  const passRatio = options.passScore / scale;
  return totalCorrect / total >= passRatio ? 'pass' : 'fail';
}

export function gradeExam(
  domains: readonly ExamDomain[],
  questions: readonly ExamQuestion[],
  picked: Record<string, readonly string[]>,
  options: ExamOptions = {},
): ExamResult {
  const perDomain = new Map<string, { correct: number; total: number }>();
  for (const domain of domains) {
    perDomain.set(domain.id, { correct: 0, total: 0 });
  }

  let totalCorrect = 0;
  for (const question of questions) {
    const bucket = perDomain.get(question.domainId);
    if (bucket) bucket.total += 1;
    if (isRight(question, picked)) {
      totalCorrect += 1;
      if (bucket) bucket.correct += 1;
    }
  }

  const total = questions.length;
  const domainScores: DomainScore[] = domains.map((domain) => {
    const bucket = perDomain.get(domain.id) ?? { correct: 0, total: 0 };
    return {
      domainId: domain.id,
      correct: bucket.correct,
      total: bucket.total,
      percent: percentOf(bucket.correct, bucket.total),
    };
  });

  return {
    totalCorrect,
    total,
    percent: percentOf(totalCorrect, total),
    domains: domainScores,
    verdict: resolveVerdict(totalCorrect, total, options),
  };
}
