# Ideias em aberto

Três ideias que o dono trouxe em 2026-12-02. Ainda não são issues: falta decidir
escopo, modelo de dados e onde cada uma vive na interface. Este arquivo guarda a
intenção para a conversa não recomeçar do zero.

## 1. Cronograma e planejamento

Hoje o site diz o que estudar, não quando. A ideia é transformar tempo em plano:

- o curso informa quanto tempo leva (a soma das lições já existe no dado);
- o leitor informa a **dedicação**: quantos dias por semana e quantos minutos por
  dia;
- o site devolve um **calendário** com as lições distribuídas, não uma lista;
- o calendário inclui **revisão espaçada**: um dia de estudo carrega a lição nova
  e também uma revisão curta do que foi visto antes (o par natural do quiz, que
  já guarda o que foi respondido).

Perguntas a decidir: o calendário é editável ou o site apenas sugere? O que
acontece quando o leitor atrasa um dia, o plano escorrega sozinho ou pede
decisão? Revisão entra como quiz da lição antiga ou como bloco próprio?

## 2. Painel do leitor

Um lugar que responde "como eu estou":

- percentual da trilha concluído (por curso e por trilha);
- horas de estudo registradas;
- percentual de acerto no quiz, por curso e no total;
- o que está pendente e o que está atrasado em relação ao cronograma.

Hoje `Progresso` na navbar abre um menu com três números e o JSON exportado. A
ideia é uma página de verdade, alimentada pelo mesmo store local.

Perguntas a decidir: com o que medir acerto, já que o quiz pode ser refeito? Só a
última tentativa conta, a melhor, ou todas? Horas de estudo vêm do tempo de
leitura estimado ou de um cronômetro real?

## 3. Sessão de estudo

Hoje o leitor entra no curso e clica em próxima. A ideia é que exista uma
**sessão**: ao começar, ele diz quanto tempo tem, o site monta a sequência (lição
nova, revisão, quiz) e, ao terminar, registra o que foi feito.

Isso amarra as duas ideias acima: o cronograma diz o que cabe hoje, a sessão
executa, o painel registra o resultado.

Perguntas a decidir: a sessão substitui a navegação livre ou convive com ela?
Uma sessão pode ser interrompida e retomada? Onde ela vive na interface: na home,
na página da trilha, ou uma rota própria?

## O que já existe e serve de base

- `src/lib/study-store.ts` guarda status por chave (`lição`, `project:<curso>`) e
  exporta/importa JSON.
- `src/lib/study-state.svelte.ts` expõe o mesmo store para as ilhas.
- O quiz reporta o resultado por pergunta, e cada questão pode apontar para nota,
  lição, curso e fonte externa (`related`).
- O curso já declara tempo estimado, contagem de lições e projeto com critério.
