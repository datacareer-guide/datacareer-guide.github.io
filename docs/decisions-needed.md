# O que espera decisão sua

Escrito enquanto você estava fora. Tudo abaixo está no ar em
`https://fleet-a1.tail2f4647.ts.net:8446/` e o Storybook em `:8448/`; nada aqui
depende de conteúdo que só você pode escrever, exceto onde está dito.

## 1. Como um curso termina — **decidido: C, projeto com critério**

Escolhido em 2026-12-02 depois de conferir Learn to Cloud (fecha o tópico em entrega
verificada, "progress means more than checking off lessons") e DataTalksClub Zoomcamp (projeto
final com peer review, certificado só com projeto entregue). O selo `3/3` foi descartado: nenhuma
das duas premia marcar lição.

O que existe agora: o fim do curso mostra **cenário, o que você entrega, e "está certo quando"** —
uma lista curta que o leitor confere no próprio trabalho — mais a prova que cobre o curso e o
próximo curso. Módulo sem projeto diz isso em vez de inventar um.

## 1.1 O protótipo antigo (histórico)

Abra `https://fleet-a1.tail2f4647.ts.net:8446/lessons/de-101-databases-3/?variant=A`
e troque o `A` por `B` e `C`. A barra preta no rodapé também alterna (setas do
teclado funcionam). São três desfechos estruturalmente diferentes:

| variante | desfecho | herda de |
| --- | --- | --- |
| **A** | folha de fechamento: o que você sabe fazer, projeto, prova, próximo curso | manual impresso |
| **B** | selo `3/3` com o nome do curso, depois prova e próximo curso | LDEFF |
| **C** | o projeto ocupa a página; a prova vira nota de pé | DataTalksClub |

Recomendo **A**, com uma coisa de **B**: o número `3/3` é o único jeito de dizer
"você terminou" sem inventar badge. A pergunta que só você responde: **um curso
termina num projeto obrigatório ou a prova é suficiente?**

## 2. O contrato do módulo precisa da sua redação

`src/content.config.ts` aceita, por módulo:

```yaml
outcome:
  can: "o que a pessoa sabe fazer ao final, uma linha"
  deliverable: "o artefato ou projeto que prova"
  effort: "4-6 h"
```

Vazios hoje em 30 de 30 módulos; `bun run content:gaps` escreve
`docs/content-todo.md` com a lista. A decisão que é sua: **esse é o formato
certo?** Se sim, escreva um módulo e eu ajusto a página; se não, o schema muda
antes de você escrever 30.

## 3. O papel da nota

Você disse que ainda não entendeu o objetivo delas. Minha leitura, aplicada ao
site: a nota é verbete de referência, citado pela lição, não aula. Se a leitura
estiver errada, as notas viram outra coisa e a lição também.

## 4. Granularidade da lição

Hoje: 3 lições de 20-25 min por módulo, cada uma com um exercício. As referências
que você mandou variam de 15 min (LDEFF) a 728 aulas (Gabriel Greco). **20-25
min por lição, 3 a 6 por módulo** é a minha aposta; diga se é a sua.

## 5. Branch e publicação

`feat/astro-v1` tem 8 commits e CI verde. O deploy do GitHub Pages está
configurado para `main` e nunca rodou. Falta você decidir: **merge na main agora,
abrir PR, ou continuar na branch?**

## O que eu não posso fazer sem você

- Escrever qualquer texto de currículo (lição, resultado de módulo, exercício).
- Confirmar se as fontes das outras 4 notas estão certas; só as duas do 101 de
  Engenharia de Dados passaram pela verificação de URL e título.
- Reescrever as frases legais de Privacidade e Contribuir que a passagem de
  unslop deixou intactas por serem fato, não estilo.

## Resolvido enquanto você estava fora

- `LocalGraph` deixou de desenhar caixinhas e rótulo cortado: ponto, curva, rótulo
  ao lado, e a área é a caixa dos nós reais.
- A prancha não encolhe mais no celular: ela rola na horizontal e mantém 34rem.
- O bloco de prosa duplicado de `Privacy` e `Contributing` virou `.longform` no
  `global.css`.
- Modelo do curso registrado em `docs/adr/0001-course-and-lesson.md`.
- `--ink-muted` estava em 4.14:1 sobre a superfície do sidebar e foi escurecido
  para 5.4:1; três blocos `<pre>` roláveis ganharam `tabindex="0"`.
- Verificação de acessibilidade virou comando: `bun run a11y` roda axe-core em 11
  páginas do build e falha se houver violação WCAG A/AA. Hoje: zero.

## Pendências técnicas registradas

- Tema escuro está adiado por decisão registrada no `DESIGN.md`; o site tem uma
  paleta só.
- As lições existem em dois idiomas apenas para o módulo semeado.
