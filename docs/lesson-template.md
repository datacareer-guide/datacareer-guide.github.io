# Escrever uma lição

O agente não escreve isto. Este arquivo é a forma, não o conteúdo: copie, escreva
por cima, e `bun run check` diz se o formato está certo.

## Onde o arquivo mora

```
src/content/lessons/pt/de-101-databases-1.md
src/content/lessons/en/de-101-databases-1.md
```

O nome é `<module-id>-<ordem>.md` e o `moduleId` do frontmatter precisa existir em
`src/content/tracks/*.yaml`. O slug vira o id da lição, então ele é o mesmo nos
dois idiomas e o progresso marcado em um vale no outro.

## O frontmatter

```yaml
---
moduleId: de-101-databases
order: 1
title: OLTP versus OLAP
goal: Distinguir os dois regimes de acesso e escolher o banco pelo padrão de acesso.
minutes: 25
status: published
quiz:
  - id: q1
    question:
      pt: Um relatório de 18 meses roda no banco do checkout. Qual é o problema?
      en: An 18-month report runs on the checkout database. What is the problem?
    options:
      - id: a
        text: { pt: Ele compete por locks com as escritas., en: It competes for locks with writes. }
      - id: b
        text: { pt: Falta índice., en: An index is missing. }
    answer: a
    explanation:
      pt: Leitura analítica longa segura recursos que a escrita precisa.
      en: Long analytical reads hold resources the writes need.
refs:
  - title: PostgreSQL 19 Documentation — Concurrency Control
    url: https://www.postgresql.org/docs/current/mvcc.html
    kind: official-docs
---
```

| campo | regra |
| --- | --- |
| `goal` | uma linha, começando por um verbo: o que a pessoa sabe fazer ao final |
| `minutes` | número. 15 a 30 sustenta o ritmo de uma lição por sessão |
| `quiz` | a única avaliação da lição. Múltipla escolha, com explicação por pergunta |
| `refs` | a fonte primária que a lição ensina. Sem fonte, a lição não está pronta |
| `status` | `draft` enquanto o corpo não existe; `published` quando existe |

## O corpo

Markdown puro, depois do `---`. A forma que funciona neste site:

1. **O problema, em um parágrafo.** A situação concreta que a pessoa reconhece.
2. **A ideia, com o termo técnico.** Duas ou três seções `##`, cada uma com um
   exemplo real — uma consulta, um número, um caso de produção.
3. **O que quebra.** A armadilha específica, com o porquê.
4. **O quiz fica no frontmatter**, não no corpo. Sem quiz, a lição não mostra seção de
   avaliação — e não existe exercício aberto neste produto.

Regras de prosa do projeto: frase curta, voz ativa, sem travessão, sem "vale
ressaltar". Ligação com outra nota ou lição por `[[slug]]`.

## Antes de publicar

```bash
bun run check       # formato do frontmatter, tipos, links
bun run test        # integridade do conteúdo (idiomas, slugs, wikilinks)
bun run content:gaps # diz o que ainda falta em cada módulo
bun run a11y        # acessibilidade do build
```

Uma lição sem corpo aparece na página dizendo que o corpo está pendente. Se você
preferir esconder lições sem corpo, mude `status` para `draft` e o filtro da
coleção cuida do resto.
