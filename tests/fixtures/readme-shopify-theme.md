# Shopify Theme: Performance & CRO on Horizon

Showcase project on a demo coffee store. Not client results.

- **5 custom product blocks:** coffee profile, guide dialog, FAQ with FAQPage JSON-LD, bundle offer, trust badges.
- **Bundle offer:** up to 3 items, live total, one-call add to cart; 4.2 KB JS (1.6 KB gzip), loaded only on products with a bundle.
- **GA4 funnel:** view_item to purchase through a Shopify custom pixel (sandboxed, off the main thread).
- **A/B test:** bundle placement through Shopify Rollouts, sample size planned (about 6,700 sessions per variant for a +20% lift).
- **Speed budget in CI:** Lighthouse CI fails under performance 85 or accessibility 95.

![Theme Check](docs/screenshots/01-theme-check.png)

## Results

| What | Result |
|---|---|
| Theme Check | **0 errors**, 391 files; 0 offenses in the 6 files built here; 50 warnings, all in upstream Horizon files never edited here |
| JS added | **4.2 KB** raw, 1.6 KB gzip (`assets/bundle-offer.js`, budget 6 KB), loaded only on products with a bundle |
| Lighthouse (before / after) | not measured yet: needs the dev store (`docs/performance.md`) |
| A/B test | plan and variant shipped; no result claimed (demo store has no traffic) |

## What testing found

1. **The GA4 pixel sends no theme or variant id.** The A/B plan named the GA4 funnel as the primary metric, but GA4 cannot split by Rollouts variant from these events. Per-variant numbers come from the Rollouts report; GA4 gives the overall funnel. Shown in the data-flow diagram and Limits.
2. **All 50 Theme Check warnings sit in Horizon files.** Each of the 33 files was added once from upstream and never edited, so fixing them would fork Horizon and block clean updates.

## How it works

| Part | What it does | Files |
|---|---|---|
| Coffee profile | origin, process, altitude, roast meter, notes, brew methods | `blocks/coffee-profile.liquid` |
| Guide dialog | brew or size guide table in a native `<dialog>` | `blocks/guide-dialog.liquid` |
| Product FAQ | accordion + FAQPage JSON-LD | `blocks/product-faq.liquid` |
| Bundle offer | up to 3 items, live total, one-call add to cart | `blocks/bundle-offer.liquid`, `assets/bundle-offer.js` |
| Trust badges | shipping, returns, secure checkout | `blocks/trust-badges.liquid` |
| SEO schema | WebSite + SearchAction, BreadcrumbList | `snippets/structured-data-extra.liquid` |
| GA4 funnel | view_item to purchase via Shopify custom pixel | `analytics/ga4-custom-pixel.js` |
| A/B test | bundle placement, Shopify Rollouts | `docs/ab-test.md` |
| Store setup | metaobject + metafield definitions, idempotent | `scripts/setup-store.mjs` |

- Blocks render nothing when their metafield is empty: safe on every product.
- No new apps, no testing scripts: A/B through Rollouts, discount through automatic discounts.
- Bundle uses Horizon's own `CartLinesUpdateEvent`: drawer refresh without forking theme code.
- Custom code in separate files: upstream Horizon updates merge cleanly.
- Stack: Liquid, Horizon theme blocks, metaobjects, Web Components, Shopify CLI, Theme Check, Lighthouse CI, GitHub Actions, GA4, Shopify Rollouts.

## Screenshots

<!-- gallery:screenshots:start -->
1 screenshots from local runs (showcase, not client data).

<table>
<tr><td width="50%" valign="top"><a href="docs/screenshots/01-theme-check.png"><img src="docs/screenshots/01-theme-check.png" alt="Theme Check: 391 files, 0 errors; 0 offenses in the 6 files built here, all 50 warnings in untouched Horizon files"></a><br><sub>Theme Check: 391 files, 0 errors; 0 offenses in the 6 files built here, all 50 warnings in untouched Horizon files</sub></td></tr>
</table>
<!-- gallery:screenshots:end -->

## Architecture

Regenerate: `python scripts/generate-diagrams.py docs/diagrams/architecture.drawio`, then export each page with draw.io.

<!-- gallery:architecture:start -->
Nine draw.io diagrams; source in `docs/diagrams/architecture.drawio`. Click for full size.

<table>
<tr><td width="33%" valign="top"><a href="docs/diagrams/1-context.png"><img src="docs/diagrams/1-context.png" alt="1. System context"></a><br><sub>1. System context</sub></td><td width="33%" valign="top"><a href="docs/diagrams/2-containers.png"><img src="docs/diagrams/2-containers.png" alt="2. Containers"></a><br><sub>2. Containers</sub></td><td width="33%" valign="top"><a href="docs/diagrams/3-deployment.png"><img src="docs/diagrams/3-deployment.png" alt="3. Deployment"></a><br><sub>3. Deployment</sub></td></tr>
<tr><td width="33%" valign="top"><a href="docs/diagrams/4-data-flow.png"><img src="docs/diagrams/4-data-flow.png" alt="4. Data flow: content and analytics"></a><br><sub>4. Data flow: content and analytics</sub></td><td width="33%" valign="top"><a href="docs/diagrams/5-sequence.png"><img src="docs/diagrams/5-sequence.png" alt="5. Bundle add-to-cart sequence"></a><br><sub>5. Bundle add-to-cart sequence</sub></td><td width="33%" valign="top"><a href="docs/diagrams/6-use-cases.png"><img src="docs/diagrams/6-use-cases.png" alt="6. Use cases"></a><br><sub>6. Use cases</sub></td></tr>
<tr><td width="33%" valign="top"><a href="docs/diagrams/7-modules.png"><img src="docs/diagrams/7-modules.png" alt="7. Modules: product page blocks"></a><br><sub>7. Modules: product page blocks</sub></td><td width="33%" valign="top"><a href="docs/diagrams/8-data-model.png"><img src="docs/diagrams/8-data-model.png" alt="8. Data model"></a><br><sub>8. Data model</sub></td><td width="33%" valign="top"><a href="docs/diagrams/9-state-machines.png"><img src="docs/diagrams/9-state-machines.png" alt="9. State machines"></a><br><sub>9. State machines</sub></td></tr>
</table>
<!-- gallery:architecture:end -->

## Run it

```bash
npm install -g @shopify/cli
shopify theme check                      # lint
shopify theme dev --store your-store     # local preview with hot reload

# one time, creates the content model
SHOPIFY_STORE=your-store.myshopify.com SHOPIFY_ADMIN_TOKEN=shpat_xxx node scripts/setup-store.mjs
```
Deploy: Shopify GitHub integration on `main`. Lighthouse CI turns on with repo variable `LIGHTHOUSE_ENABLED=true` plus the secrets listed in `.github/workflows/lighthouse.yml`.

## Cloud version

Hosted by Shopify: the GitHub integration syncs `main` to the theme; Rollouts serves Theme A and B. No servers to run. Cost: the Shopify plan of the store; Lighthouse CI runs on GitHub Actions.

## Decisions

<!-- gallery:decisions:start -->
- [0001: Horizon as the base theme](docs/adr/0001-horizon-base.md)
- [0002: Metaobjects for structured product content](docs/adr/0002-metaobjects-for-product-content.md)
- [0003: Shopify Rollouts for A/B tests](docs/adr/0003-native-rollouts-for-ab-tests.md)
- [0004: Bundle add with one Cart AJAX call and Horizon events](docs/adr/0004-bundle-add-via-cart-ajax.md)
- [0005: Repo stays private](docs/adr/0005-license-and-visibility.md)
<!-- gallery:decisions:end -->

## Limits

- No storefront screenshots or Lighthouse numbers yet: both need a connected dev store (`shopify theme dev --store <store>`, one sign-in by the owner).
- A/B results not claimed: the demo store has no traffic.
- Per-variant analysis uses the Rollouts report; the GA4 pixel does not tag events with the variant.
- Base: Shopify Horizon, upstream commit `c531fd5`. Horizon license: themes for Shopify merchants only, no redistribution. Repo stays private (`docs/adr/0005`).
