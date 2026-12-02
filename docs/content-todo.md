# Conteúdo: o que falta

Gerado por `scripts/content-gaps.mjs` a partir de `src/content`. 0 de 30 módulos com contrato completo.

Cada módulo ganha três campos em `src/content/tracks/*.yaml`:

```yaml
outcome:
  can: "Escrever uma consulta com JOIN e agregação sem consultar a documentação."
  deliverable: "Um relatório de vendas por região a partir de duas tabelas."
  effort: "4-6 h"
```

Nenhum destes campos é escrito por agente: são o currículo, e o currículo é seu.

## Módulos (30 com lacuna)

| trilha | nível | módulo | título | falta |
| --- | --- | --- | --- | --- |
| ai-ml-engineer | 101 | `ml-101-python` | Python para Dados e ML | resultado (o que a pessoa sabe fazer); entrega (artefato ou projeto); tempo; nenhuma nota ligada |
| ai-ml-engineer | 101 | `ml-101-math` | Matemática Aplicada | resultado (o que a pessoa sabe fazer); entrega (artefato ou projeto); tempo; nenhuma nota ligada |
| ai-ml-engineer | 101 | `ml-101-ml` | Fundamentos de Machine Learning | resultado (o que a pessoa sabe fazer); entrega (artefato ou projeto); tempo; nenhuma nota ligada |
| ai-ml-engineer | 201 | `ml-201-features` | Engenharia de Features | resultado (o que a pessoa sabe fazer); entrega (artefato ou projeto); tempo; nota incremental-load sem baralho |
| ai-ml-engineer | 201 | `ml-201-classical` | ML Clássico em Produção | resultado (o que a pessoa sabe fazer); entrega (artefato ou projeto); tempo; nota dimensional-modeling sem baralho |
| ai-ml-engineer | 301 | `ml-301-llm` | LLM Engineering | resultado (o que a pessoa sabe fazer); entrega (artefato ou projeto); tempo; nenhuma nota ligada |
| ai-ml-engineer | 301 | `ml-301-rag` | RAG e Recuperação | resultado (o que a pessoa sabe fazer); entrega (artefato ou projeto); tempo; nenhuma nota ligada |
| ai-ml-engineer | 301 | `ml-301-evals` | Avaliação e MLOps de Serving | resultado (o que a pessoa sabe fazer); entrega (artefato ou projeto); tempo; nenhuma nota ligada |
| analytics-engineer | 101 | `ae-101-sql-olap` | SQL e Bancos Analíticos | resultado (o que a pessoa sabe fazer); entrega (artefato ou projeto); tempo |
| analytics-engineer | 101 | `ae-101-elt` | ELT na Prática | resultado (o que a pessoa sabe fazer); entrega (artefato ou projeto); tempo |
| analytics-engineer | 201 | `ae-201-modeling` | Modelagem Dimensional e Cargas Incrementais | resultado (o que a pessoa sabe fazer); entrega (artefato ou projeto); tempo; nota dimensional-modeling sem baralho; nota incremental-load sem baralho |
| analytics-engineer | branch | `ae-branch-core` | Core Analytics | resultado (o que a pessoa sabe fazer); entrega (artefato ou projeto); tempo; nota dimensional-modeling sem baralho; nota incremental-load sem baralho |
| analytics-engineer | branch | `ae-branch-digital` | Digital Analytics e Coleta | resultado (o que a pessoa sabe fazer); entrega (artefato ou projeto); tempo; nota digital-analytics-data-layer com menos de 2 links |
| data-engineer | 101 | `de-101-history` | História e Contexto | resultado (o que a pessoa sabe fazer); entrega (artefato ou projeto); tempo; nenhuma nota ligada |
| data-engineer | 101 | `de-101-databases` | Bancos de Dados | resultado (o que a pessoa sabe fazer); entrega (artefato ou projeto); tempo |
| data-engineer | 101 | `de-101-pipelines` | Pipelines de Dados | resultado (o que a pessoa sabe fazer); entrega (artefato ou projeto); tempo |
| data-engineer | 101 | `de-101-arch` | Arquitetura de Dados | resultado (o que a pessoa sabe fazer); entrega (artefato ou projeto); tempo; nenhuma nota ligada |
| data-engineer | 101 | `de-101-dev` | Python e SQL Essencial | resultado (o que a pessoa sabe fazer); entrega (artefato ou projeto); tempo; nenhuma nota ligada |
| data-engineer | 201 | `de-201-modeling` | Modelagem de Dados e SCD | resultado (o que a pessoa sabe fazer); entrega (artefato ou projeto); tempo; nota dimensional-modeling sem baralho; nota incremental-load sem baralho |
| data-engineer | 201 | `de-201-transform` | Transformação de Dados | resultado (o que a pessoa sabe fazer); entrega (artefato ou projeto); tempo; nenhuma nota ligada |
| data-engineer | 201 | `de-201-sql-adv` | SQL Avançado e Performance | resultado (o que a pessoa sabe fazer); entrega (artefato ou projeto); tempo; nenhuma nota ligada |
| data-engineer | 201 | `de-201-cloud-dataops` | Cloud Computing e DataOps | resultado (o que a pessoa sabe fazer); entrega (artefato ou projeto); tempo; nenhuma nota ligada |
| data-engineer | 201 | `de-201-orchestrators` | Orquestradores | resultado (o que a pessoa sabe fazer); entrega (artefato ou projeto); tempo; nenhuma nota ligada |
| data-engineer | 201 | `de-201-soft-skills` | Soft Skills e Gestão de Projetos | resultado (o que a pessoa sabe fazer); entrega (artefato ou projeto); tempo; nenhuma nota ligada |
| data-engineer | 301 | `de-301-streaming` | Streaming e Tempo Real | resultado (o que a pessoa sabe fazer); entrega (artefato ou projeto); tempo; nenhuma nota ligada |
| data-engineer | 301 | `de-301-observability` | Observabilidade e Linhagem | resultado (o que a pessoa sabe fazer); entrega (artefato ou projeto); tempo; nenhuma nota ligada |
| data-engineer | 301 | `de-301-quality` | Qualidade, Governança e LGPD/GDPR | resultado (o que a pessoa sabe fazer); entrega (artefato ou projeto); tempo; nenhuma nota ligada |
| data-engineer | 301 | `de-301-swe-dist` | Sistemas Distribuídos e Engenharia de Software para Dados | resultado (o que a pessoa sabe fazer); entrega (artefato ou projeto); tempo; nenhuma nota ligada |
| data-engineer | 301 | `de-301-messaging` | Mensageria e Integração em Tempo Real | resultado (o que a pessoa sabe fazer); entrega (artefato ou projeto); tempo; nenhuma nota ligada |
| data-engineer | 301 | `de-301-mlops` | MLOps e Feature Pipelines | resultado (o que a pessoa sabe fazer); entrega (artefato ou projeto); tempo; nenhuma nota ligada |

## Notas

| nota | minutos de leitura | baralho | links |
| --- | --- | --- | --- |
| `databases-oltp-olap` | 2 | sim | 2 |
| `digital-analytics-data-layer` | 2 | sim | 1 |
| `dimensional-modeling` | 2 | não | 3 |
| `etl-vs-elt` | 2 | sim | 2 |
| `incremental-load` | 2 | não | 3 |
| `scd-type-2` | 2 | sim | 2 |
