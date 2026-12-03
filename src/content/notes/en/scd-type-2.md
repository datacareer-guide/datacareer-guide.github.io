---
title: SCD type 2
summary: Keep a dimension's history with valid_from, valid_to and is_current, so a 2023 fact still tells the 2023 truth.
level: '201'
tags:
  - modeling
  - scd
  - history
updatedAt: 2026-12-01
refs:
  - title: Kimball Group — Slowly Changing Dimensions
    url: https://www.kimballgroup.com/2008/02/slowly-changing-dimensions/
    kind: official-docs
  - title: dbt — Snapshots
    url: https://docs.getdbt.com/docs/build/snapshots
    kind: official-docs
---

A customer changes plan, country, segment. If the dimension overwrites the old value, every historical report starts lying: 2023 sales appear under the segment the customer only bought into in 2025. SCD type 2 fixes this by keeping versions.

## The three classic variants

- **Type 1** — overwrite. Simple, loses history, fine for fixing a typo.
- **Type 2** — a new row per version, with a validity interval. Preserves history; grows over time.
- **Type 3** — an extra column (`previous_segment`). Keeps one transition only; rarely worth it.

Type 2 is the market default because it is the only one that answers "what did the record look like on the sale date?" without a parallel audit table.

## The column contract

| Column | Role |
| --- | --- |
| `valid_from` | Start of that version's validity (inclusive) |
| `valid_to` | End of validity (exclusive); `NULL` or `'9999-12-31'` for the open version |
| `is_current` | Boolean shortcut to the open version |
| `customer_key` | Surrogate key; facts reference this column, not `customer_id` |

Half-open intervals (`>= valid_from AND < valid_to`) avoid a one-day overlap and are easier to test than closed ranges.

## Canonical query

```sql
-- Who was the customer at the moment of each order?
SELECT
  f.order_id,
  f.order_date,
  d.customer_id,
  d.segment,
  d.country
FROM fct_orders AS f
JOIN dim_customers AS d
  ON d.customer_id = f.customer_id
 AND f.order_date >= d.valid_from
 AND f.order_date <  COALESCE(d.valid_to, TIMESTAMP '9999-12-31')
ORDER BY f.order_date;

-- Current version, for operational screens
SELECT customer_id, segment
FROM dim_customers
WHERE is_current;
```

## Traps

- **Null `valid_to` with a naive `>=`.** `f.order_date <= d.valid_to` never matches the open version. Use `COALESCE` or `is_current`.
- **Two open versions for one customer.** Assert `COUNT(*) WHERE is_current GROUP BY customer_id HAVING COUNT(*) > 1` in CI.
- **Fact pointing at the wrong surrogate.** The correct join uses the event date; the wrong one uses `is_current` and rewrites history.
- **Non-idempotent load.** Re-running without closing the previous version creates an overlap — the mechanism lives in [[incremental-load]].

The overall shape of the dimension and the fact is in [[dimensional-modeling]].
