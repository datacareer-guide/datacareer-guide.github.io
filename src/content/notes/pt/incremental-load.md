---
title: Carga incremental
summary: Processar só o que mudou desde a última execução — com watermark, MERGE e idempotência, senão "incremental" vira sinônimo de dados duplicados.
level: '201'
tags:
  - pipelines
  - incremental
  - idempotencia
updatedAt: 2026-12-01
refs:
  - title: dbt — Incremental models
    url: https://docs.getdbt.com/docs/build/incremental-models
    kind: official-docs
  - title: BigQuery — MERGE statement
    url: https://cloud.google.com/bigquery/docs/reference/standard-sql/dml-syntax#merge_statement
    kind: official-docs
---

Reprocessar a tabela inteira todo dia funciona até a tabela ficar grande. A carga incremental troca volume por estado: ela precisa lembrar até onde leu e provar que rodar de novo não muda o resultado.

## Watermark: o marcador de progresso

Um watermark é o limite superior já processado — normalmente `updated_at` da origem, mas pode ser um `id` monotônico ou um offset de log. A próxima execução lê `WHERE updated_at > :last_watermark`. Três cuidados:

1. **Fuso e precisão.** `updated_at` sem timezone em origem e destino é a fonte mais comum de dado perdido ou reprocessado.
2. **Sobreposição deliberada.** Ler `updated_at > last_watermark - 5 minutes` cobre transações que commitam fora de ordem; o MERGE absorve a duplicação.
3. **Watermark por partição.** Um único watermark global transforma um backfill em bloqueio.

## MERGE: o que torna a carga idempotente

```sql
-- dbt: modelo incremental com estratégia merge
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

Com `unique_key`, o dbt gera um `MERGE` que atualiza a linha existente e insere a nova. Sem `unique_key`, o incremental apenas faz append — e a segunda execução duplica.

## Teste que prova a idempotência

Rode o job duas vezes e compare a contagem por partição:

```sql
SELECT order_date, COUNT(*) AS rows
FROM marts.fct_orders
GROUP BY order_date
ORDER BY order_date;
```

O número precisa ser idêntico entre as execuções. Se não for, o problema costuma estar em uma das três causas: chave de negócio não única na origem, `updated_at` nulo e portanto nunca selecionado, ou MERGE sem `unique_key`.

## Onde isso encosta no resto

- A extração que alimenta o incremental é a fronteira discutida em [[etl-vs-elt]].
- Dimensões com histórico precisam fechar a versão anterior e abrir a nova na mesma transação — veja [[scd-type-2]].
- O grão da tabela de destino decide se o MERGE pode usar a chave de negócio — veja [[dimensional-modeling]].
