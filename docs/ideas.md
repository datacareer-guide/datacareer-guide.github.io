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

## 4. Depois do login

O login existe para uma coisa: tirar o progresso do navegador. Todo o resto é
consequência disso. A ordem abaixo respeita dependência, não entusiasmo.

### O que o GitHub nos dá hoje

Escopo `read:user`, que devolve `id`, `login`, `name` e `avatar_url`.

| dado | usamos? | por quê |
|---|---|---|
| `id` | sim, é a chave | `login` pode ser trocado pelo usuário a qualquer momento; o id não |
| `login` | sim | é o que a pessoa reconhece como "eu" |
| `name` | sim, com fallback para `login` | pode vir nulo |
| `avatar_url` | sim, mas fora da navbar | ver abaixo |
| e-mail | **não** | `read:user` só devolve e-mail público; privado exige o escopo `user:email`, que pede permissão extra e aumenta a superfície de dado pessoal sem nenhuma feature precisando dele |

Sobre o avatar: usar `avatar_url` na navbar faz **toda página vista por uma pessoa
logada** carregar uma imagem de `avatars.githubusercontent.com`. Isso é uma
requisição a terceiro por pageview, o que é rastreamento de fato e custa LCP.

Decisão tomada: **monograma na navbar** (implementado, `lib/monogram.ts`), avatar
real só em `/conta`. O passo seguinte, quando o avatar importar, é **baixar uma
vez no login** e servir do nosso domínio: `R2` para o arquivo, caminho estável no
`users` (`avatar_key`), `Cache-Control` longo e revalidação na troca de foto. Só
faz sentido depois que a tabela `users` existir.

### Fundação (sem isso, nenhuma feature abaixo existe)

1. `users` — `github_id` (chave), `login`, `name`, `avatar_url`, `created_at`,
   `last_seen_at`.
2. `progress` — `user_id`, `node_key`, `status`, `updated_at`; espelha as chaves
   que o `study-store` já usa (`lesson:*`, `quiz:*`, `card:*:*`, `project:*`).
3. `sync` — no login, sobe o local e desce o do servidor, união por chave com
   `updated_at` mais recente vencendo. O local continua funcionando deslogado.
4. `DELETE /api/account` — apaga usuário e tudo que aponta para ele, com
   confirmação. É obrigação legal, não cortesia.
5. Política de privacidade reescrita: passa a existir conta, progresso e histórico.

### Primeira camada (o pagamento)

6. **Progresso entre dispositivos** — a razão do login.
7. **Tentativas de quiz** — `attempts` (`user_id`, `node_key`, `score`, `total`,
   `created_at`). Sem isso o painel não pode dizer "% de acerto" honestamente;
   com isso, a pergunta vira política: última tentativa, melhor, ou todas.
8. **Sessões de estudo** — `sessions` (`user_id`, `started_at`, `ended_at`,
   `minutes`, `nodes`). Dá "horas estudadas" sem cronômetro inventado.

### Segunda camada (as ideias já anotadas)

9. **Painel** — só leitura sobre 6, 7 e 8: % da trilha, horas, acerto, pendências.
10. **Revisão espaçada** — `reviews` (`user_id`, `node_key`, `due_at`, `interval`,
    `ease`), calculada por cron. Enviar lembrete por e-mail exige ou o escopo
    `user:email` (na hora, com motivo na tela) ou um endereço coletado à parte.
11. **Cronograma** — `plans` (`user_id`, `course_id`, `minutes_per_day`, `days`) e o
    calendário derivado; revisão espaçada entra no dia como bloco curto.
12. **Sessão de estudo** — junta 9, 10 e 11: diz o que cabe hoje e registra o que
    foi feito.

### Terceira camada (opcional, depois)

13. Perfil público com resumo de progresso, compartilhável.
14. Anotações por lição — conteúdo gerado por usuário, com limite de tamanho e
    moderação; só se houver pedido real.
15. Exportar e apagar tudo pela própria conta (portabilidade, LGPD art. 18).

### Decisões que travam a fundação

- **Progresso deslogado continua local?** Sim, e sobe no primeiro login. A
  alternativa, exigir login para estudar, mata a leitura anônima.
- **Guardamos as respostas ou só a nota?** Só a nota reduz dado pessoal e basta
  para "% de acerto"; guardar respostas permite revisão por pergunta, ao custo de
  um registro por questão.
- **Um dispositivo por conta ou vários?** Vários é o ponto da feature; o custo é
  resolver conflito de escrita, que a regra do `updated_at` já resolve.

## 5. Autoria e contribuição por conteúdo

O dono quer que cada conteúdo carregue **quem escreveu e quem contribuiu**. Hoje o
`author` do JSON-LD é a organização, o que é honesto enquanto uma pessoa escreve
tudo, e deixa de ser quando a comunidade entra.

O que o dado precisa antes da interface:

- `authors: string[]` e `contributors: string[]` por entrada (nota, lição, curso),
  com ids estáveis de pessoa, não nomes soltos;
- uma tabela/coleção `people` com id, nome, GitHub e site opcional;
- no JSON-LD, `author` passa a apontar para `Person` quando houver pessoa;
- na página, "escrito por" e "revisado por" separados, com link para o perfil;
- no `/contributing`, o passo a passo de como aparecer como contribuidor.

Decisão pendente: contribuição vira linha em `CONTRIBUTORS.md` (como hoje) ou
passa a ser dado por arquivo, com histórico? A segunda é a única que responde
"quem escreveu esta lição".
