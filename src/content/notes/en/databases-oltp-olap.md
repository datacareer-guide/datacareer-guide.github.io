---
title: OLTP and OLAP databases
summary: The same data in two opposite designs — normalised by row to write, compressed by column to read.
level: '101'
tags:
  - databases
  - modeling
  - foundations
updatedAt: 2026-12-01
refs:
  - title: A Relational Model of Data for Large Shared Data Banks (Codd, 1970)
    url: https://www.seas.upenn.edu/~zives/03f/cis550/codd.pdf
    kind: article
  - title: PostgreSQL 19 Documentation — Concurrency Control
    url: https://www.postgresql.org/docs/current/mvcc.html
    kind: official-docs
  - title: BigQuery — Overview of BigQuery storage
    url: https://cloud.google.com/bigquery/docs/storage_overview
    kind: official-docs
  - title: Designing Data-Intensive Applications (Martin Kleppmann, O'Reilly)
    url: https://dataintensive.net/
    kind: book
---

OLTP and OLAP are not products, they are access regimes. A transactional database answers "record this order and hand me the balance"; an analytical database answers "sum 18 months of revenue by region". Optimising for the first means normalising until every fact has exactly one home; optimising for the second means the opposite.

## How we got here

Codd published the relational model in 1970 and the following decade consolidated OLTP: small records, many short transactions, B-tree indexes and ACID. In the 1990s the data warehouse split analytical load off the operational database — Inmon arguing for a normalised corporate repository, Kimball arguing for dimensional marts. In the 2000s columnar storage (Vertica, Redshift, BigQuery) and column compression changed the economics: reading 4 of 80 columns started costing roughly 4/80 of the I/O.

## What actually changes

| Dimension | OLTP | OLAP |
| --- | --- | --- |
| Dominant operation | Point INSERT/UPDATE | SELECT with aggregation |
| Model | Normalised (3NF) | Denormalised (star) |
| Storage | Row | Column |
| Index | B-tree per key | Zone maps, partitions |
| Consistency | Strong ACID | Often eventual on ingest |
| Load | Thousands of concurrent users | A few large jobs |

The practical consequence: running a heavy report against the transactional database competes for locks with checkout. That is why pipelines exist — and why [[etl-vs-elt]] matters: moving data is the border between the two regimes.

## A minimal example

```sql
-- OLTP: fetch ONE order with its lines, by key
SELECT o.id, o.created_at, i.sku, i.quantity
FROM orders AS o
JOIN order_items AS i ON i.order_id = o.id
WHERE o.id = 987654;

-- OLAP: aggregate 18 months of orders, scanning only the columns needed
SELECT DATE_TRUNC(created_at, MONTH) AS month, SUM(total_cents) / 100.0 AS revenue
FROM orders
WHERE created_at >= '2025-01-01'
GROUP BY month
ORDER BY month;
```

The second query would be a serious problem on an operational database: full scan, aggregation, contention with writes. On an analytical store it is the normal case — and the design of the tables it reads is the subject of [[dimensional-modeling]].

## What to keep

- Pick the database by access pattern, not by popularity.
- ACID is a per-transaction guarantee; analytical aggregation does not need it, it needs reproducibility.
- A dataset serving both regimes at once is a compromise, not a bonus: HTAP exists, but it pays in isolation and cost predictability.
