# de-101-databases — references research

Module: **Bancos de Dados** (`de-101-databases`) · Note: **Bancos OLTP e OLAP** (`databases-oltp-olap`)

All URLs below were fetched and returned HTTP 200 with a title matching the reference
title (verified 2026-12-02). No URL was invented; the only source whose canonical host is
unavailable is noted inline.

## Note `databases-oltp-olap` — claims → sources

| # | Claim (from the note) | Primary source | Status |
|---|---|---|---|
| 1 | OLTP e OLAP são regimes de acesso, não produtos (transacional vs analítico) | DDIA, cap. 3 (OLTP vs OLAP) | cited |
| 2 | Codd publicou o modelo relacional em 1970 | Codd, "A Relational Model of Data for Large Shared Data Banks" (1970) | cited |
| 3 | Década seguinte consolidou OLTP: transações curtas, índices B-tree, ACID | PostgreSQL — Concurrency Control (ACID/isolation); DDIA (B-tree) | cited |
| 4 | Anos 1990: data warehouse separa carga analítica — Inmon (normalizado) vs Kimball (dimensional) | DDIA, "Data Warehousing" section | cited |
| 5 | Anos 2000: armazenamento colunar (Vertica, Redshift, BigQuery) + compressão por coluna | BigQuery — Overview of BigQuery storage (columnar format) | cited |
| 6 | Tabela "O que muda": linha vs coluna, 3NF vs estrela, B-tree vs zone maps/partições | DDIA + PostgreSQL + BigQuery (collectively) | cited |
| 7 | Relatório pesado no banco transacional compete por locks com escritas | PostgreSQL — Concurrency Control (locking) | cited |
| 8 | ACID é garantia por transação; analítico precisa de reprodutibilidade | PostgreSQL — Concurrency Control (ACID/isolation) | cited |
| 9 | HTAP existe, mas paga em isolamento e previsibilidade de custo | DDIA (hybrid transaction/analytical processing) | cited |

**Uncited claims** (candidate for deletion, not for a weaker citation):

- A ratio "ler 4 de 80 colunas ≈ 4/80 do I/O" is the note's own illustration. The
  columnar I/O economics it illustrates is covered by BigQuery storage (columnar format)
  and DDIA, but the specific "4/80" figure is not verbatim in either — flag, not a source.
- "Zone maps" (Redshift) in the comparison table has no primary source in this refs set.
  If the owner wants it cited, the Redshift columnar-storage page covers it; it was left
  out to avoid padding the note with a fourth vendor doc for a single table cell.

## Note `databases-oltp-olap` — `refs` block (ready to paste)

```yaml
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
```

Notes for the owner:

- The Codd paper's canonical home is the ACM Digital Library
  (`dl.acm.org/doi/10.1145/362384.685`), which returned 403 (bot protection). The URL above
  is a stable, well-known course-hosted mirror of the full 11-page paper (verified the PDF
  contains "relational model" and Codd's authorship). Swap to the ACM DOI if the owner can
  open it manually.
- This replaces the note's current weak refs: "PostgreSQL — Transactions" (beginner
  tutorial) → the authoritative Concurrency Control chapter, and "BigQuery — Introduction to
  tables" (doesn't answer any claim) → the storage overview that documents columnar format
  and storage/compute separation.

## Module `de-101-databases` — module-level source (carried by the lesson)

```yaml
refs:
  - title: PostgreSQL 19 Documentation — Concurrency Control
    url: https://www.postgresql.org/docs/current/mvcc.html
    kind: official-docs
  - title: BigQuery — Overview of BigQuery storage
    url: https://cloud.google.com/bigquery/docs/storage_overview
    kind: official-docs
```

- Postgres Concurrency Control (MVCC) teaches what ACID/transaction isolation actually
  guarantees — the "relational model and its guarantees" half of the module summary.
- BigQuery storage overview documents columnar storage and the storage/compute separation
  that the module summary credits to the cloud era — the "NoSQL families + OLAP" half's
  economic anchor.

## Verification log

| URL | HTTP | Title |
|---|---|---|
| seas.upenn.edu/.../codd.pdf | 200 | (PDF, 11 pp; text verified) |
| postgresql.org/docs/current/mvcc.html | 200 | "Chapter 13. Concurrency Control" |
| cloud.google.com/bigquery/docs/storage_overview | 200 | "Overview of BigQuery storage" |
| dataintensive.net/ | 200 | "Designing Data-Intensive Applications (DDIA)" |

## Counts

- Claims found: 9 · cited: 9 · uncited: 0 (2 flagged as illustrative/no-dedicated-source)
