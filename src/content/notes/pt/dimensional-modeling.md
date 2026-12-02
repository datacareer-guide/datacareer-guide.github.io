---
title: Modelagem dimensional
summary: Fatos medem eventos, dimensões descrevem contexto — e o grão declarado é o contrato que impede dois números de existirem para a mesma pergunta.
level: '201'
tags:
  - modelagem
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

Kimball resumiu a modelagem dimensional em uma frase: organize os dados em torno de processos de negócio, não de entidades corporativas. O resultado são duas formas de tabela — fatos, que registram o que aconteceu, e dimensões, que descrevem o contexto do que aconteceu.

## Grão antes de tudo

O grão é a resposta a "o que é uma linha desta tabela?". Em `fct_order_items` o grão é o item do pedido; em `fct_orders` é o pedido. Declarar o grão resolve 80% das discussões de modelagem, porque impede somas que contam o mesmo pedido três vezes.

Uma regra prática: toda medida deve ser aditiva no grão declarado. Se não for, o grão está errado ou a medida pertence a outro fato.

## Estrela versus floco de neve

Estrela: dimensões desnormalizadas, um JOIN a partir do fato. Floco de neve: dimensões normalizadas em sub-dimensões, mais JOINs, menos duplicação. Ferramentas colunares tornaram a desnormalização barata, então a estrela domina. Floco de neve ainda aparece em Data Vault e em dimensões grandes e compartilhadas.

## Um esquema mínimo

```sql
CREATE TABLE dim_customers (
  customer_key  BIGINT PRIMARY KEY,  -- surrogate key
  customer_id   TEXT   NOT NULL,     -- chave de negócio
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

A surrogate key (`customer_key`) é o que permite mais de uma versão do mesmo cliente sem quebrar o fato. Esse mecanismo é exatamente o assunto de [[scd-type-2]], e a diferença entre o desenho e a carga diária está em [[incremental-load]].

## Armadilhas comuns

- **Dimensão degenerada esquecida.** O número do pedido não é atributo de dimensão — mora no fato.
- **Fato sem dimensão de data.** Sem `dim_date` não existe "mesmo período do ano passado".
- **Medida não aditiva no grão errado.** Percentual e média não somam; guarde numerador e denominador.
- **Junção com a versão errada da dimensão.** Um fato antigo precisa apontar para a versão vigente na data do evento, não para a atual.

A escolha do banco onde essas tabelas vivem é outra conversa: [[databases-oltp-olap]] explica por que o analítico é colunar.
