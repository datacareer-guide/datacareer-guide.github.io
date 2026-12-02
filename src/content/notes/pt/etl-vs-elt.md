---
title: ETL versus ELT
summary: Transformar antes ou depois de carregar — a ordem parece detalhe e decide onde mora o custo, o schema e a reprodutibilidade.
level: '101'
tags:
  - pipelines
  - etl
  - elt
  - fundamentos
updatedAt: 2026-12-01
refs:
  - title: dbt — What is ELT?
    url: https://docs.getdbt.com/terms/elt
    kind: official-docs
  - title: Google Cloud — Extract, load, transform
    url: https://cloud.google.com/architecture/building-a-bigquery-elt-pipeline
    kind: official-docs
---

A sigla é a mesma desde os anos 1990; a ordem mudou. ETL extrai, transforma num servidor intermediário e só então carrega. ELT extrai, carrega cru no destino e transforma lá dentro, com SQL versionado. A troca não foi estética: armazenamento ficou barato e computação analítica ficou elástica.

## Por que o ELT venceu no analítico

- **Reprocessar é barato.** O dado bruto fica intacto; mudar uma regra de negócio significa rodar outro modelo, não pedir ao time de origem para extrair de novo.
- **A transformação é código.** Modelos versionados, testados e revisados em PR valem mais que um job proprietário que ninguém sabe editar.
- **O destino é o motor.** Empurrar a transformação para o warehouse usa o mesmo poder de processamento que fará as consultas.

O preço: o dado cru precisa de governança (contém PII, cresce sem limite) e o schema precisa de contrato, senão o ELT vira um depósito. ETL ainda é a escolha certa quando a transformação precisa acontecer antes do dado cruzar uma fronteira regulatória, ou quando o destino não tem capacidade de transformação.

## Onde a linha é desenhada

```sql
-- ELT: o dado cru já está em raw_orders; a regra vive no modelo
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

Repare que a query não sabe de onde o dado veio — e é isso que a torna testável. A carga que a alimenta é uma decisão separada, tratada em [[incremental-load]].

## O que guardar

- ELT é o padrão analítico; ETL sobrevive onde a transformação é barreira de compliance.
- Os dois exigem idempotência. Rodar duas vezes não pode dobrar o faturamento.
- O banco transacional que origina a extração tem outras garantias — veja [[databases-oltp-olap]] para não confundir os dois regimes.
