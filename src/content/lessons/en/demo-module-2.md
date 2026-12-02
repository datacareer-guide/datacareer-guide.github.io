---
courseId: demo-module
order: 2
title: Chave de negócio e MERGE
goal: Escolher a chave que identifica uma linha e escrever a escrita que sobrescreve em vez de acrescentar.
minutes: 20
bodyStatus: ready
refs:
  - title: BigQuery MERGE
    url: https://cloud.google.com/bigquery/docs/reference/standard-sql/dml-syntax#merge_statement
    kind: official-docs
quiz:
  retake: true
  questions:
    - id: demo-2-q1
      type: multiple
      question:
        pt: Que decisões fazem a segunda execução convergir para o mesmo estado?
        en: Which decisions make the second run converge to the same state?
      options:
        - id: a
          text:
            pt: Escolher uma chave que identifique a linha de negócio.
            en: Choose a key that identifies the business row.
        - id: b
          text:
            pt: Escrever com MERGE em vez de INSERT.
            en: Write with MERGE instead of INSERT.
        - id: c
          text:
            pt: Aumentar o paralelismo do job.
            en: Increase the job parallelism.
      answers: [a, b]
      explanation:
        pt: A chave diz o que é a mesma linha; o MERGE usa a chave para atualizar ou inserir. Paralelismo não muda o efeito de uma escrita que acrescenta.
        en: The key says what the same row is; MERGE uses it to update or insert. Parallelism does not change the effect of an appending write.
      related:
        - lesson: demo-module-1
          title: 'Lição 1: Por que a mesma carga roda duas vezes'
        - title: BigQuery MERGE statement
          url: https://cloud.google.com/bigquery/docs/reference/standard-sql/dml-syntax#merge_statement
---

O MERGE não é um detalhe de sintaxe. Ele é a tradução, em SQL, da frase "se esta linha já existe, atualize; se não, insira".

## A chave decide o resto

Se a chave for a data de processamento, cada execução cria uma linha nova. Se for o identificador do pedido e a data do evento, a reexecução encontra a linha e atualiza. A escolha da chave é a decisão de modelagem; o MERGE é consequência.

```sql
MERGE fct_orders AS f
USING stg_orders AS s
  ON f.order_id = s.order_id AND f.order_date = s.order_date
WHEN MATCHED THEN UPDATE SET amount = s.amount
WHEN NOT MATCHED THEN INSERT (order_id, order_date, amount)
  VALUES (s.order_id, s.order_date, s.amount);
```

## O erro que aparece depois

Usar `CURRENT_DATE()` na chave parece funcionar no dia e quebra no reprocessamento. A data que importa é a do evento, sempre.
