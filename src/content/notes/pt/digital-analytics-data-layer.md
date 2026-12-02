---
title: Camada de dados de digital analytics
summary: dataLayer, Consent Mode v2 e governança de schema — o evento que não foi coletado com consentimento não existe, e o que foi sem contrato não é confiável.
level: '201'
tags:
  - digital-analytics
  - gtm
  - consentimento
  - governanca
updatedAt: 2026-12-01
refs:
  - title: Google — Consent Mode overview
    url: https://developers.google.com/tag-platform/security/concepts/consent-mode
    kind: official-docs
  - title: Google Tag Manager — dataLayer
    url: https://developers.google.com/tag-platform/tag-manager/datalayer
    kind: official-docs
  - title: GA4 — Recommended events
    url: https://support.google.com/analytics/answer/9267735
    kind: official-docs
---

A camada de dados de digital analytics é o pipeline mais próximo do usuário: o navegador emite um evento, o tag manager o traduz em chamadas para as ferramentas, e o warehouse recebe a cópia. Ela falha de um jeito específico — silenciosamente. Um seletor CSS que muda derruba a coleta e ninguém percebe até o relatório de fim de trimestre.

## A ordem correta das preocupações

1. **Consentimento antes de coleta.** Consent Mode v2 distingue `analytics_storage` e `ad_storage`; sem sinal, a tag precisa operar em modo negado.
2. **Schema antes da tag.** O evento tem um nome estável e um conjunto de parâmetros acordado; a tag só lê o que existe.
3. **Contrato antes do dashboard.** O que o evento significa precisa estar escrito, com dono.

## Instrumentação

```js
// 1. Consentimento primeiro (default negado, atualizado após o usuário decidir)
window.dataLayer = window.dataLayer || [];
function gtag() {
  window.dataLayer.push(arguments);
}
gtag('consent', 'default', {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  analytics_storage: 'denied',
});
gtag('consent', 'update', {
  analytics_storage: 'granted',
  ad_storage: 'denied',
});

// 2. Evento com schema estável — nomes e tipos definidos em contrato
window.dataLayer.push({
  event: 'checkout_step',
  event_id: crypto.randomUUID(),      // deduplicação entre web e servidor
  checkout_step: 2,
  checkout_step_name: 'payment',
  cart_value: 249.9,
  currency: 'BRL',
  item_count: 2,
});
```

`event_id` é o que permite reconciliar coleta client-side com o evento server-side sem contar duas vezes. Sem ele, a soma entre as duas fontes sempre fecha errado.

## Governança de schema, na prática

- **Um evento, um nome.** `purchase` e `order_complete` para a mesma ação duplicam receita.
- **Tipos fixos.** `cart_value` como string em uma release e número na seguinte quebra agregação a jusante.
- **Versionamento no contrato.** O schema vive em um repositório com PR, revisão e changelog — igual a qualquer outro pipeline.
- **Teste de coleta.** Um evento sintético por release, verificado no debug view, vale mais que documentação.

## O que guardar

O dado coletado só é útil se chegar ao warehouse com a mesma semântica — a discussão de ELT e de dado cru em [[etl-vs-elt]] se aplica palavra por palavra aqui, só que o "extract" é um `/collect` no navegador.
