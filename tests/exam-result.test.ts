import { describe, expect, it } from 'vitest';

import { gradeExam } from '@/lib/exam-result';

const domains = [{ id: 'd1' }, { id: 'd2' }];

const questions = [
  { id: 'q1', domainId: 'd1', answers: ['a'] },
  { id: 'q2', domainId: 'd1', answers: ['a', 'b'] },
  { id: 'q3', domainId: 'd2', answers: ['c'] },
];

describe('gradeExam', () => {
  it('counts every question right, order-insensitive for multiple answers', () => {
    const result = gradeExam(domains, questions, { q1: ['a'], q2: ['b', 'a'], q3: ['c'] });
    expect(result.totalCorrect).toBe(3);
    expect(result.total).toBe(3);
    expect(result.percent).toBe(100);
    expect(result.domains).toEqual([
      { domainId: 'd1', correct: 2, total: 2, percent: 100 },
      { domainId: 'd2', correct: 1, total: 1, percent: 100 },
    ]);
  });

  it('counts none right', () => {
    const result = gradeExam(domains, questions, { q1: ['x'], q2: ['x'], q3: ['x'] });
    expect(result.totalCorrect).toBe(0);
    expect(result.total).toBe(3);
    expect(result.percent).toBe(0);
    expect(result.domains).toEqual([
      { domainId: 'd1', correct: 0, total: 2, percent: 0 },
      { domainId: 'd2', correct: 0, total: 1, percent: 0 },
    ]);
  });

  it('grades a domain with a single question', () => {
    const result = gradeExam(
      [{ id: 'solo' }],
      [{ id: 'q1', domainId: 'solo', answers: ['a'] }],
      { q1: ['a'] },
    );
    expect(result.domains).toEqual([{ domainId: 'solo', correct: 1, total: 1, percent: 100 }]);
  });

  it('keeps a domain with zero questions without dividing by zero', () => {
    const result = gradeExam(
      [{ id: 'has' }, { id: 'empty' }],
      [{ id: 'q1', domainId: 'has', answers: ['a'] }],
      { q1: ['a'] },
    );
    expect(result.domains).toEqual([
      { domainId: 'has', correct: 1, total: 1, percent: 100 },
      { domainId: 'empty', correct: 0, total: 0, percent: 0 },
    ]);
  });

  it('passes when the cut score on its own scale is met', () => {
    // 2 of 3 right = ~66.7%; a 600/1000 cut is 60%.
    const result = gradeExam(
      domains,
      questions,
      { q1: ['a'], q2: ['a', 'b'], q3: ['x'] },
      { passScore: 600, passScoreScale: 1000 },
    );
    expect(result.verdict).toBe('pass');
  });

  it('fails when the cut score is not met', () => {
    const result = gradeExam(
      domains,
      questions,
      { q1: ['a'], q2: ['x'], q3: ['x'] },
      { passScore: 60 },
    );
    expect(result.verdict).toBe('fail');
  });

  it('is unknown when the vendor publishes no cut score', () => {
    const result = gradeExam(domains, questions, { q1: ['a'], q2: ['a', 'b'], q3: ['c'] });
    expect(result.verdict).toBe('unknown');
  });
});
