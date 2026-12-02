---
courseId: demo-module
order: 3
title: O teste que prova que não duplica
goal: Escrever o teste que roda o job duas vezes e falha se a contagem mudar.
minutes: 20
bodyStatus: ready
refs:
  - title: dbt tests
    url: https://docs.getdbt.com/docs/build/tests
    kind: official-docs
quiz:
  retake: true
  questions:
    - id: demo-3-q1
      type: single
      question:
        pt: Um teste que passa antes e depois de você corrigir o bug serve para quê?
        en: What is a test that passes before and after the fix good for?
      options:
        - id: a
          text:
            pt: 'Para nada: ele não distingue o código quebrado do corrigido.'
            en: 'Nothing: it does not tell broken code from fixed code.'
        - id: b
          text:
            pt: Para documentar a intenção, mesmo sem pegar o bug.
            en: To document intent, even without catching the bug.
        - id: c
          text:
            pt: Para medir cobertura.
            en: To measure coverage.
      answers: [a]
      explanation:
        pt: Um teste que não falha no estado errado não protege nada. Primeiro ele precisa ficar vermelho, depois verde.
        en: A test that does not fail in the wrong state protects nothing. It has to go red first, then green.
      related:
        - lesson: demo-module-2
          title: 'Lição 2: Chave de negócio e MERGE'
        - title: dbt tests
          url: https://docs.getdbt.com/docs/build/tests
---

O teste que prova idempotência é curto: roda, conta, roda de novo, conta, compara.

## O teste mínimo

1. carregue um dia de dados;
2. conte as linhas do fato;
3. rode o job outra vez para o mesmo dia;
4. conte de novo;
5. falhe se o número mudou.

O que o teste não faz: verificar se o dado está certo. Isso é outro teste, e os dois vivem juntos.

## Onde ele mora

No repositório, junto do job, rodando no CI. Um teste que só existe no seu terminal protege o seu terminal.
