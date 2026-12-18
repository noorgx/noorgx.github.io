# RPA bots for portals with no API

Showcase project. Bots log in to self-hosted portals, download invoices and update records.

## Results

- End to end on the live portals: **74 audited steps, 68 with screenshots**, all asserted from the audit database (`scripts/e2e.sh`).
- Independent check: EspoCRM's API returns the bot's values (for example the new description).
- Page drift test: the login button is renamed after load, every selector misses, the vision fallback clicks it, the flow
  still logs in and reads 6 invoices; the audit log records one `fallback:login` step.
- Tests: 15 (runner, retries, backoff, rejection, vision request shape, live portal drift). The live-model test runs only with an API key.
- 1,000 orders placed, exactly 2,000 units; 2,001 refused with 409 and per-SKU shortages.
- money and rounding

## What testing found

- **Selectors broke on a renamed button**; a vision fallback now clicks it.

## Limits

- Runs against a mock portal for the payment step.
