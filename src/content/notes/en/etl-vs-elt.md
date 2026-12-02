---
title: ETL versus ELT
summary: Transform before or after loading — the order looks like a detail and decides where cost, schema and reproducibility live.
level: '101'
tags:
  - pipelines
  - etl
  - elt
  - foundations
updatedAt: 2026-12-01
refs:
  - title: dbt — What is ELT?
    url: https://docs.getdbt.com/terms/elt
    kind: official-docs
  - title: Google Cloud — Extract, load, transform
    url: https://cloud.google.com/architecture/building-a-bigquery-elt-pipeline
    kind: official-docs
---

The acronym is unchanged since the 1990s; the order moved. ETL extracts, transforms on an intermediate server and only then loads. ELT extracts, loads raw into the destination and transforms there, with versioned SQL. The shift was not cosmetic: storage became cheap and analytical compute became elastic.

## Why ELT won for analytics

- **Replays are cheap.** Raw data stays intact; changing a business rule means running another model, not asking the source team to extract again.
- **Transformation is code.** Models that are versioned, tested and reviewed in a PR beat a proprietary job nobody knows how to edit.
- **The destination is the engine.** Pushing transformation into the warehouse uses the same compute that will serve the queries.

The price: raw data needs governance (it holds PII, it grows without bound) and the schema needs a contract, or ELT becomes a landfill. ETL is still the right call when transformation must happen before raw data crosses a regulatory boundary, or when the destination cannot transform.

## Where the line is drawn

```sql
-- ELT: raw data already sits in raw_orders; the rule lives in the model
CREATE OR REPLACE TABLE marts.fct_orders AS
SELECT
  o.order_id,
  o.customer_id,
  o.created_at,
  o.status,
  SUM(i.quantity * i.unit_price_cents) / 100.0 AS gross_revenue
FROM raw.orders AS o
JOIN raw.order_items AS i USING (order_id)
WHERE o.status <> 'test'
GROUP BY o.order_id, o.customer_id, o.created_at, o.status;
```

Note the query has no idea where the data came from — which is exactly what makes it testable. The load that feeds it is a separate decision, covered in [[incremental-load]].

## What to keep

- ELT is the analytical default; ETL survives where transformation is a compliance boundary.
- Both require idempotency. Running twice must not double the revenue.
- The transactional database behind the extract has different guarantees — see [[databases-oltp-olap]] so you do not confuse the two regimes.
