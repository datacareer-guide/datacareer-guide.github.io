# de-101-pipelines — references research

Module: **Pipelines de Dados** (`de-101-pipelines`) · Note: **ETL versus ELT** (`etl-vs-elt`)

All URLs below were fetched and returned HTTP 200 with a title matching the reference
title (verified 2026-12-02). The note's existing second ref (GCP ELT pipeline) returned
404 and was dropped.

## Note `etl-vs-elt` — claims → sources

| # | Claim (from the note) | Primary source | Status |
|---|---|---|---|
| 1 | ETL extrai → transforma num servidor intermediário → carrega; ELT extrai → carrega cru → transforma no destino | dbt — What is ELT? | cited |
| 2 | Armazenamento ficou barato e computação analítica ficou elástica (por que ELT venceu) | dbt — What is ELT? | cited |
| 3 | Reprocessar é barato: o dado bruto fica intacto | dbt — What is ELT? | cited |
| 4 | A transformação é código: modelos versionados, testados, revisados em PR | dbt — What is dbt? (version control, testing, CI/CD) | cited |
| 5 | O destino é o motor: empurrar a transformação usa o poder de processamento do warehouse | dbt — What is ELT? | cited |
| 6 | Os dois exigem idempotência: rodar duas vezes não pode dobrar o faturamento | dbt — What is ELT? ("idempotent — recreate the warehouse") | cited |

**Uncited claims** (candidate for deletion, not for a weaker citation):

- "A sigla é a mesma desde os anos 1990" — no primary source found for the ETL acronym's
  origin. This is historical framing; drop or reword to avoid a dating claim the site
  cannot back.
- "ETL ainda é a escolha certa quando a transformação precisa acontecer antes do dado
  cruzar uma fronteira regulatória" — editorial/compliance judgment, no primary source.
  Keep only if the owner owns this opinion; otherwise delete.
- "o dado cru precisa de governança (contém PII, cresce sem limite)" — editorial; PII
  governance has sources elsewhere in the 301 track, not here.

## Note `etl-vs-elt` — `refs` block (ready to paste)

```yaml
refs:
  - title: dbt — What is ELT?
    url: https://docs.getdbt.com/terms/elt
    kind: official-docs
  - title: dbt — What is dbt?
    url: https://docs.getdbt.com/docs/introduction
    kind: official-docs
```

Notes for the owner:

- The existing "Google Cloud — Extract, load, transform"
  (`cloud.google.com/architecture/building-a-bigquery-elt-pipeline`) returned 404 and was
  dropped; `terms/elt` covers the same definition and the "why ELT won" driver without a
  vendor-specific page.
- "Carga incremental" is deliberately left to the `incremental-load` note (the note already
  links to it); the module-level source below covers it.

## Module `de-101-pipelines` — module-level source (carried by the lesson)

```yaml
refs:
  - title: dbt — Configure incremental models
    url: https://docs.getdbt.com/docs/build/incremental-models
    kind: official-docs
```

- The module summary's core contract — "carga incremental" and "o que acontece quando o job
  roda duas vezes" (idempotency) — is what dbt incremental models formalise: `is_incremental`,
  `unique_key`, and merge/append strategies so a re-run converges instead of duplicating.
- Airflow was checked and rejected: its best-practices page no longer has an idempotency
  section (0 hits), and Flink's exactly-once docs belong to `de-301-streaming`, not this
  101 module.

## Verification log

| URL | HTTP | Title |
|---|---|---|
| docs.getdbt.com/terms/elt | 200 | "Understanding ELT: extract, load, transform" |
| docs.getdbt.com/docs/introduction | 200 | "What is dbt?" |
| docs.getdbt.com/docs/build/incremental-models | 200 | "Configure incremental models" |
| cloud.google.com/architecture/building-a-bigquery-elt-pipeline | 404 | dropped |

## Counts

- Claims found: 6 · cited: 6 · uncited: 3 (historical-origin + 2 editorial)
