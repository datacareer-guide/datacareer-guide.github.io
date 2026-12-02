---
title: Digital analytics data layer
summary: dataLayer, Consent Mode v2 and schema governance — an event collected without consent does not exist, and one collected without a contract cannot be trusted.
level: '201'
tags:
  - digital-analytics
  - gtm
  - consent
  - governance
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

The digital analytics data layer is the pipeline closest to the user: the browser emits an event, the tag manager translates it into calls to the tools, and the warehouse receives the copy. It fails in a specific way — silently. A changed CSS selector kills collection and nobody notices until the end-of-quarter report.

## The right order of concerns

1. **Consent before collection.** Consent Mode v2 distinguishes `analytics_storage` from `ad_storage`; without a signal, the tag must run in denied mode.
2. **Schema before the tag.** The event has a stable name and an agreed parameter set; the tag only reads what exists.
3. **Contract before the dashboard.** What the event means must be written down, with an owner.

## Instrumentation

```js
// 1. Consent first (default denied, updated once the user decides)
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

// 2. Event with a stable schema — names and types fixed by contract
window.dataLayer.push({
  event: 'checkout_step',
  event_id: crypto.randomUUID(),      // deduplication between web and server
  checkout_step: 2,
  checkout_step_name: 'payment',
  cart_value: 249.9,
  currency: 'BRL',
  item_count: 2,
});
```

`event_id` is what lets you reconcile client-side collection with the server-side event without counting twice. Without it, the sum across both sources always adds up wrong.

## Schema governance in practice

- **One event, one name.** `purchase` and `order_complete` for the same action double the revenue.
- **Fixed types.** `cart_value` as a string in one release and a number in the next breaks aggregation downstream.
- **Versioning in the contract.** The schema lives in a repository with PRs, review and a changelog — like any other pipeline.
- **Collection test.** One synthetic event per release, checked in debug view, beats documentation.

## What to keep

Collected data is only useful if it reaches the warehouse with the same semantics — the ELT and raw-data discussion in [[etl-vs-elt]] applies word for word here, except the "extract" is a `/collect` call in the browser.
