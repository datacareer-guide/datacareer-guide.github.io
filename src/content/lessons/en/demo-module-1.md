---
courseId: demo-module
order: 1
title: Why the same load runs twice
goal: Recognise the case where a reprocessed job duplicates rows, and name the cause.
minutes: 15
bodyStatus: ready
refs:
  - title: dbt incremental models
    url: https://docs.getdbt.com/docs/build/incremental-models
    kind: official-docs
quiz:
  retake: true
  questions:
    - id: demo-1-q1
      type: single
      question:
        pt: The job failed midway and was re-run for the same window. Rows doubled. What is the cause?
        en: The job failed midway and was re-run for the same window. Rows doubled. What is the cause?
      options:
        - id: a
          text:
            pt: The write has no key, so the second run inserted again.
            en: The write has no key, so the second run inserted again.
        - id: b
          text:
            pt: The job window was wrong.
            en: The job window was wrong.
        - id: c
          text:
            pt: The database does not support transactions.
            en: The database does not support transactions.
      answers: [a]
      explanation:
        pt: Without a business key and a command that overwrites, each run appends. Reprocessing is normal; duplicating is a symptom of a non-idempotent write.
        en: Without a business key and a command that overwrites, each run appends. Reprocessing is normal; duplicating is a symptom of a non-idempotent write.
      related:
        - course: demo-module
          title: 'Demo course'
        - title: dbt incremental models
          url: https://docs.getdbt.com/docs/build/incremental-models
---

This is the demo course, so the body exists to give the layout volume.

A job running twice is routine. What cannot happen is the result changing. When a failure lands halfway through a window and the operator re-runs it, the question is always the same: does the second run overwrite or append?

## What separates reprocessing from duplicating

Reprocessing is running the same interval again. Duplicating is the effect of a write that cannot say "this row already exists". They are different things: the first is an operation, the second is a design.

Three signs the write is not idempotent:

- the final table grows after a re-run with no new data;
- the count per day changes between runs;
- the test only checks that the job finished, never that the number changed.

## What to do before writing code

Pick the business key and write the test that fails today. If the test does not fail against the current code, it proves nothing.
