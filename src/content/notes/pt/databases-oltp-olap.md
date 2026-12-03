---
title: Bancos OLTP e OLAP
summary: O mesmo dado em dois desenhos opostos — transações normalizadas por linha para escrever, colunas comprimidas para ler.
level: '101'
tags:
  - bancos-de-dados
  - modelagem
  - fundamentos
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

OLTP e OLAP não são produtos, são regimes de acesso. Um banco transacional responde "grave este pedido e me devolva o saldo"; um banco analítico responde "some o faturamento de 18 meses por região". Otimizar para o primeiro significa normalizar até cada fato ter um lugar; otimizar para o segundo significa o oposto.

## Como chegamos aqui

Codd publicou o modelo relacional em 1970 e a década seguinte consolidou o OLTP: registros pequenos, muitas transações curtas, índices B-tree e ACID. Nos anos 1990, o data warehouse separou a carga analítica do banco operacional — Inmon defendendo um repositório corporativo normalizado, Kimball defendendo marts dimensionais. Nos anos 2000, armazenamento colunar (Vertica, Redshift, BigQuery) e compressão por coluna mudaram a economia: ler 4 de 80 colunas passou a custar quase 4/80 do I/O.

## O que muda de fato

| Dimensão | OLTP | OLAP |
| --- | --- | --- |
| Operação dominante | INSERT/UPDATE pontual | SELECT com agregação |
| Modelo | Normalizado (3NF) | Desnormalizado (estrela) |
| Armazenamento | Linha | Coluna |
| Índice | B-tree por chave | Zone maps, partições |
| Consistência | ACID forte | Frequentemente eventual no ingest |
| Carga | Milhares de usuários simultâneos | Poucos jobs grandes |

A consequência prática: rodar um relatório pesado no banco transacional compete por locks com o checkout. É por isso que existe pipeline — e é por isso que [[etl-vs-elt]] importa: mover dados é a fronteira entre os dois regimes.

## Um exemplo mínimo

```sql
-- OLTP: recuperar UM pedido, com suas linhas, por chave
SELECT o.id, o.created_at, i.sku, i.quantity
FROM orders AS o
JOIN order_items AS i ON i.order_id = o.id
WHERE o.id = 987654;

-- OLAP: agregar 18 meses de pedidos, varrendo apenas as colunas necessárias
SELECT DATE_TRUNC(created_at, MONTH) AS month, SUM(total_cents) / 100.0 AS revenue
FROM orders
WHERE created_at >= '2025-01-01'
GROUP BY month
ORDER BY month;
```

A segunda query seria um problema sério num banco operacional: varredura completa, agregação e concorrência com escritas. No analítico ela é o caso de uso normal — e o desenho das tabelas que ela consulta é assunto de [[dimensional-modeling]].

## O que guardar

- Escolha o banco pelo padrão de acesso, não pela popularidade.
- ACID é uma garantia por transação; agregação analítica não precisa dela, precisa de reprodutibilidade.
- Um dataset que serve os dois regimes ao mesmo tempo é um compromisso, não um bônus: HTAP existe, mas paga em isolamento e previsibilidade de custo.
