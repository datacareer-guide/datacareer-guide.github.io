---
title: Dimensional modeling
summary: Facts measure events, dimensions describe context — and the declared grain is the contract that stops two numbers existing for the same question.
level: '201'
tags:
  - modeling
  - data-warehouse
  - kimball
updatedAt: 2026-12-01
refs:
  - title: Kimball Group — Dimensional Modeling Techniques
    url: https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/
    kind: official-docs
  - title: dbt — How we structure our dbt projects
    url: https://docs.getdbt.com/best-practices/how-we-structure/1-guide-overview
    kind: official-docs
---

Kimball compressed dimensional modeling into one sentence: organise data around business processes, not corporate entities. The result is two table shapes — facts, which record what happened, and dimensions, which describe the context of what happened.

## Grain before everything

Grain answers "what is one row of this table?". In `fct_order_items` the grain is the order line; in `fct_orders` it is the order. Declaring the grain settles 80% of modeling arguments, because it prevents sums that count the same order three times.

A practical rule: every measure must be additive at the declared grain. If it is not, the grain is wrong or the measure belongs in another fact.

## Star versus snowflake

Star: denormalised dimensions, one JOIN away from the fact. Snowflake: dimensions normalised into sub-dimensions, more JOINs, less duplication. Columnar engines made denormalisation cheap, so the star dominates. Snowflake still shows up in Data Vault and in large shared dimensions.

## A minimal schema

```sql
CREATE TABLE dim_customers (
  customer_key  BIGINT PRIMARY KEY,  -- surrogate key
  customer_id   TEXT   NOT NULL,     -- business key
  email         TEXT,
  country       TEXT,
  segment       TEXT,
  valid_from    TIMESTAMP NOT NULL,
  valid_to      TIMESTAMP,
  is_current    BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE fct_orders (
  order_id      BIGINT PRIMARY KEY,
  customer_key  BIGINT NOT NULL REFERENCES dim_customers (customer_key),
  order_date    DATE   NOT NULL,
  status        TEXT   NOT NULL,
  gross_revenue NUMERIC(12, 2) NOT NULL
);
```

The surrogate key (`customer_key`) is what allows more than one version of the same customer without breaking the fact. That mechanism is exactly the subject of [[scd-type-2]], and the gap between the design and the daily load is [[incremental-load]].

## Common traps

- **Forgotten degenerate dimension.** The order number is not a dimension attribute — it lives on the fact.
- **Fact without a date dimension.** Without `dim_date` there is no same-period-last-year.
- **Non-additive measure at the wrong grain.** Percentages and averages do not sum; store numerator and denominator.
- **Joining the wrong dimension version.** An old fact must point at the version current on the event date, not the latest one.

Where those tables live is a separate conversation: [[databases-oltp-olap]] explains why analytical stores are columnar.
