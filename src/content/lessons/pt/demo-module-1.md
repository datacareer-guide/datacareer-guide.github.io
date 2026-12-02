---
courseId: demo-module
order: 1
title: Por que a mesma carga roda duas vezes
goal: Reconhecer o cenário em que um job reprocessado duplica dados e nomear a causa.
minutes: 15
bodyStatus: ready
refs:
  - title: dbt incremental models
    url: https://docs.getdbt.com/docs/build/incremental-models
    kind: official-docs
quiz:
  retake: true
  questions:
    - id: demo-1-q1
      type: single
      question:
        pt: O job falhou no meio e foi reexecutado para a mesma janela. As linhas dobraram. Qual é a causa?
        en: The job failed midway and was re-run for the same window. Rows doubled. What is the cause?
      options:
        - id: a
          text:
            pt: A escrita não tem chave, então a segunda execução inseriu de novo.
            en: The write has no key, so the second run inserted again.
        - id: b
          text:
            pt: A janela do job estava errada.
            en: The job window was wrong.
        - id: c
          text:
            pt: O banco não suporta transações.
            en: The database does not support transactions.
      answers: [a]
      explanation:
        pt: Sem chave de negócio e um comando que sobrescreva, cada execução acrescenta. Reprocessar é normal; duplicar é sintoma de escrita não idempotente.
        en: Without a business key and a command that overwrites, each run appends. Reprocessing is normal; duplicating is a symptom of a non-idempotent write.
      related:
        - course: demo-module
          title: Curso de demonstração
        - title: dbt incremental models
          url: https://docs.getdbt.com/docs/build/incremental-models
---

**Em breve** viraria mentira aqui: este é o curso de demonstração, então o corpo existe para dar volume ao layout.

Um job que roda duas vezes é rotina. O que não pode acontecer é o resultado mudar. Quando a falha acontece no meio de uma janela e o operador reexecuta, a pergunta é sempre a mesma: a segunda execução sobrescreve ou acrescenta?

## O que separa reprocessar de duplicar

Reprocessar é rodar de novo o mesmo intervalo de dados. Duplicar é o efeito de uma escrita que não sabe dizer "esta linha já existe". São coisas diferentes: a primeira é operação, a segunda é desenho.

Três sinais de que a escrita não é idempotente:

- a tabela final cresce depois de uma reexecução sem dado novo;
- a contagem por dia muda entre execuções;
- o teste olha só se o job terminou, nunca se o número mudou.

## O que fazer antes de escrever código

Escolha a chave de negócio e escreva o teste que falha hoje. Se o teste não falha com o código atual, ele não prova nada.
