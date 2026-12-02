# O que ainda falta

> Substitui a versão anterior deste arquivo, cujas cinco perguntas foram respondidas. As decisões
> estão registradas em `docs/adr/0001-course-and-lesson.md`, `0002-hierarchy.md` e `DESIGN.md`.

Estado em 2026-12-02, branch `feat/astro-v1`, 35 commits à frente de `main`, CI verde.

## Decidido (não é mais pergunta)

| decisão | resultado |
|---|---|
| direção visual | B · Manual: papel, serifa, acento vinho, prancha esquemática |
| fim do curso | projeto com cenário, entrega e critério (trilha); simulado (certificação) |
| avaliação | só quiz. Sem exercício aberto |
| fluxo do quiz | responder, avançar sem feedback, placar no fim, revisão separada |
| tipos de questão | uma resposta ou várias; o autor decide se pode refazer |
| hierarquia | Trilha › Curso (módulo ou certificação) › Lição › Quiz, e Nota como referência |
| certificações | ementa transcrita dos guias oficiais, com links de inscrição, questões e trilha |
| progresso | existe em cada nível: lição, quiz e curso; lição é o que se marca |

## O que só você pode escrever

1. **Corpo das lições.** Três lições do módulo `de-101-databases` existem com o corpo
   pendente. São 30 módulos, 3 a 6 lições cada.
2. **Contrato do módulo.** 0 de 30 módulos têm `outcome` (`can`, `deliverable`, `effort`).
   Sem isso a página da trilha mostra "resultado a definir" em tudo.
3. **Questões de quiz.** Nenhuma lição tem `quiz:`. O componente e o schema estão prontos.
4. **Projetos com critério.** Três módulos têm projeto, nenhum tem `criteria`.
5. **Lições dos cursos de certificação.** As três ementas estão transcritas; nenhuma tem
   lição ainda.

## O que eu ainda posso fazer sem você

1. **Página do curso de trilha.** Hoje o curso é uma linha dentro da página da trilha. Uma
   página `/tracks/<trilha>/<curso>` com ementa, lições, projeto e progresso deixaria o curso
   de trilha igual ao de certificação, que já é uma página.
2. **Simulado.** A casca dá para construir com questões de exemplo: banco por domínio, tempo,
   nota de corte do fornecedor, resultado reaproveitando a tela do quiz com quebra por domínio.
   O conteúdo é seu.
3. **Estado do projeto no progresso.** Hoje o projeto é um link no sidebar. Falta um estado
   ("a fazer", "entregue") e uma forma honesta de o leitor registrar que entregou.
4. **Storybook incompleto.** Têm história: `Plate`, `SearchTrigger`, `LessonSidebar`, `Quiz`,
   `CourseEnd`. Faltam nav, footer, atlas da trilha, baralho de flashcards.
5. **Modo de estudo de flashcards.** Hoje os baralhos só aparecem dentro da aba da nota.
6. **Tema escuro.** Adiado por decisão no `DESIGN.md`; a paleta é uma só.

## Publicação

- Sem PR aberto. O workflow de deploy roda em `main` e nunca rodou.
- Decidir: abrir PR, merge na `main`, ou continuar na branch.

## Armadilhas conhecidas

- `bun run check` completo estoura 400 s nesta máquina; rodar `bunx astro check` e
  `bunx svelte-check` separados.
- `tailwindcss` precisa estar no `viteFinal` do Storybook, senão as utilities não existem
  dentro das stories.
- `src/content/study/*.yaml` agora exige `quiz: { retake, questions }`; os testes cobrem
  `answers` como array.
