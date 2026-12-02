---
title: Incremental load
summary: Process only what changed since the last run — with a watermark, MERGE and idempotency, or "incremental" becomes a synonym for duplicated data.
level: '201'
tags:
  - pipelines
  - incremental
  - idempotency
updatedAt: 2026-12-01
refs:
  - title: dbt — Incremental models
    url: https://docs.getdbt.com/docs/build/incremental-models
    kind: official-docs
  - title: BigQuery — MERGE statement
    url: https://cloud.google.com/bigquery/docs/reference/standard-sql/dml-syntax#merge_statement
    kind: official-docs
---

Reprocessing the whole table every day works until the table gets big. An incremental load trades volume for state: it must remember how far it read and prove that running again changes nothing.

## Watermark: the progress marker

A watermark is the upper bound already processed — usually the source's `updated_at`, but it can be a monotonic `id` or a log offset. The next run reads `WHERE updated_at > :last_watermark`. Three precautions:

1. **Time zone and precision.** `updated_at` without a time zone on either side is the most common source of lost or reprocessed data.
2. **Deliberate overlap.** Reading `updated_at > last_watermark - 5 minutes` covers transactions that commit out of order; the MERGE absorbs the duplication.
3. **Per-partition watermarks.** One global watermark turns a backfill into a lock.

## MERGE: what makes the load idempotent

```sql
-- dbt: incremental model with the merge strategy
{{ config(
    materialized='incremental',
    unique_key='order_id',
    incremental_strategy='merge',
    partition_by={'field': 'order_date', 'data_type': 'date'}
) }}

SELECT order_id, customer_id, order_date, status, gross_revenue
FROM {{ ref('stg_orders') }}
{% if is_incremental() %}
WHERE updated_at > (SELECT COALESCE(MAX(updated_at), TIMESTAMP '1970-01-01') FROM {{ this }})
{% endif %}
```

With `unique_key`, dbt generates a `MERGE` that updates the existing row and inserts the new one. Without `unique_key`, the incremental model appends only — and the second run duplicates.

## The test that proves idempotency

Run the job twice and compare row counts per partition:

```sql
SELECT order_date, COUNT(*) AS rows
FROM marts.fct_orders
GROUP BY order_date
ORDER BY order_date;
```

The number must be identical across runs. When it is not, the cause is usually one of three: a business key that is not unique at the source, a null `updated_at` that is therefore never selected, or a MERGE without `unique_key`.

## Where this touches the rest

- The extraction feeding the incremental is the boundary discussed in [[etl-vs-elt]].
- Dimensions with history must close the previous version and open the new one in the same transaction — see [[scd-type-2]].
- The destination table's grain decides whether the MERGE can use the business key — see [[dimensional-modeling]].
