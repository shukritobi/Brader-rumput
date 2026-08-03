# Ameer Brader Rumput — Website & Quote Desk

A mobile-first landscape storefront and enquiry system for Ameer Brader Rumput.

## What is included

- Distinct editorial green/lime design with an original CSS landscape illustration
- Searchable catalog for artificial grass, natural grass, planter boxes and drainage cells
- Three-step quote builder with area and cutting-allowance calculation
- Same-origin Cloudflare Pages Function for quote submission
- D1 database storage with spam honeypot, validation and per-IP rate limiting
- Password-protected Quote Desk at `/admin.html`
- Lead stages: new, contacted, site visit, quoted, won and lost
- WhatsApp follow-up, call links and CSV export
- Security headers and GitHub Actions quality check

## Cloudflare Pages setup

1. Create a D1 database named `brader-rumput-quotes`.
2. In the Pages project, add a D1 binding named `DB` and select that database.
3. Apply `migrations/0001_create_quotes.sql` to the database.
4. Add encrypted environment variables:
   - `ADMIN_TOKEN` — a long random password for Quote Desk
   - `IP_HASH_SALT` — a different long random value
5. Deploy the repository root as the Pages output directory.
6. Open `/admin.html` and enter the `ADMIN_TOKEN`.

The public form deliberately uses a generic WhatsApp share link because the screenshots did not show a confirmed business phone number. Once Ameer confirms the number, replace `https://wa.me/?text=` in `index.html` with `https://wa.me/60XXXXXXXXX?text=`.

## Local development

```bash
cp .dev.vars.example .dev.vars
npm run dev
```

For local D1 development, create or bind a database called `brader-rumput-quotes`, then run:

```bash
npm run db:local
```

## Quality check

```bash
npm run check
```
