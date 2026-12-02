---
title: SCD tipo 2
summary: Guardar o histórico de uma dimensão com valid_from, valid_to e is_current, para que um fato de 2023 continue contando a verdade de 2023.
level: '201'
tags:
  - modelagem
  - scd
  - historico
updatedAt: 2026-12-01
refs:
  - title: Kimball Group — Slowly Changing Dimensions
    url: https://www.kimballgroup.com/2008/02/slowly-changing-dimensions/
    kind: official-docs
  - title: dbt — Snapshots
    url: https://docs.getdbt.com/docs/build/snapshots
    kind: official-docs
---

Um cliente muda de plano, de país, de segmento. Se a dimensão sobrescreve o valor antigo, todo relatório histórico passa a mentir: as vendas de 2023 aparecem no segmento que o cliente só adquiriu em 2025. SCD tipo 2 resolve isso mantendo versões.

## As três variantes clássicas

- **Tipo 1** — sobrescreve. Simples, perde história, adequado para corrigir erro de digitação.
- **Tipo 2** — nova linha por versão, com intervalo de validade. Preserva história; cresce com o tempo.
- **Tipo 3** — coluna extra (`previous_segment`). Só guarda uma transição; raramente vale a pena.

O tipo 2 é o padrão de mercado porque é o único que responde "como era o cadastro na data da venda?" sem tabela de auditoria paralela.

## O contrato de colunas

| Coluna | Papel |
| --- | --- |
| `valid_from` | Início da vigência daquela versão (inclusivo) |
| `valid_to` | Fim da vigência (exclusivo); `NULL` ou `'9999-12-31'` para a versão aberta |
| `is_current` | Atalho booleano para a versão aberta |
| `customer_key` | Surrogate key; o fato referencia esta coluna, não `customer_id` |

Meia-abertura (`>= valid_from AND < valid_to`) evita sobreposição de um dia e é mais fácil de testar do que intervalos fechados.

## Consulta canônica

```sql
-- Quem era o cliente no momento de cada pedido?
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

-- Versão atual, para telas operacionais
SELECT customer_id, segment
FROM dim_customers
WHERE is_current;
```

## Armadilhas

- **`valid_to` nulo somado a `>=` ingênuo.** `f.order_date <= d.valid_to` nunca casa com a versão aberta. Use `COALESCE` ou `is_current`.
- **Duas versões abertas para o mesmo cliente.** Teste `COUNT(*) WHERE is_current GROUP BY customer_id HAVING COUNT(*) > 1` no CI.
- **Fato apontando para surrogate errada.** A junção correta usa a data do evento; a errada usa `is_current` e reescreve a história.
- **Carga não idempotente.** Reprocessar sem fechar a versão anterior cria sobreposição — o mecanismo está em [[incremental-load]].

O desenho geral da dimensão e do fato está em [[dimensional-modeling]].
