# visa-wizard · CLAUDE.md

Free public-facing Colombian visa wizard. Hosted at `visa.colguides.com`. Part of the Colombian City Guides network. Top-of-funnel traffic driver into the broader concierge.

## What this is

A useful free tool that asks pertinent questions and routes the user to the right Colombian visa with full requirements. No money, no documents, no funnel pressure. The goal is rank for "Colombia visa" queries, build trust, soft-handoff to Catalina + a recommended immigration attorney when the user is ready to apply.

## What this is NOT

Not a case-management system. Not a document portal. Not a payment funnel. We never collect documents or money through this tool. The user gets a recommendation and a list of who to talk to next.

## Architecture

- Cloudflare Pages, project name `visa-wizard`, custom domain `visa.colguides.com`
- Static HTML + vanilla JS, no build step
- Shared `/css/site.css` (different from medellin.guide's inlined pattern; closer to barranquilla.guide's shared-stylesheet model because we have 13+ near-identical pages)
- `data/visas.json` is the single source of truth for visa rules. Update once, propagates everywhere.
- 13 result pages, one per visa type, each at its own URL for SEO

## Branding

Same paisa palette as the .guide network:
- `--pb-bg: #f6efe2` (warm cream)
- `--pb-ink: #1f1a14` (dark)
- `--pb-gold: #c9a84c`
- `--pb-terra: #b04a25`
- Fonts: Fraunces (headers), Inter (body), Caveat (handwritten accent)

No em dashes ANYWHERE. Use commas, periods, colons, ` · `.

No marketing speak. Honest framing only.

## Routes

- `/` · the wizard (asks ~5-7 questions, routes to a result page)
- `/pip5/` · Tourist entry (PIP-5)
- `/v-nomad/` · Digital Nomad Visa (V)
- `/v-student/` · Student Visa (V)
- `/v-medical/` · Medical Treatment Visa (V)
- `/v-business/` · Business / Commercial (V)
- `/m-pensionado/` · Retiree / Pensionado (M)
- `/m-rentista/` · Rentista (M)
- `/m-investor/` · Real-estate Investor (M)
- `/m-partner/` · Colombian Partner or Spouse (M)
- `/m-work/` · Work Visa (M)
- `/m-parent/` · Parent of a Colombian (M)
- `/r-resident/` · Resident Visa (R)

## SMMLV note

2026 SMMLV (Colombian minimum monthly wage) is `1,750,905 COP`. All income floors below derive from this. If the SMMLV changes, update once in `data/visas.json` and re-render. The next change will be January 2027 when Colombia announces the new SMMLV.

## Disclaimers

Every page has a heavy "not legal advice" callout near the top. The wizard result page reinforces "talk to a licensed Colombian immigration attorney before applying."

## Attribution

Built by Norte Sur Consulting S.A.S. (mikec.pro) for the Colombian City Guides network. Mike Chartrand, Mikec.pro.

## Recent changes

- **2026-05-26** · Initial scaffold. Created project skeleton, encoded visa rules from medellin.guide/guides/visas-colombia.html into structured data, built wizard + 13 result pages, set up Cloudflare Pages deployment plan for visa.colguides.com. Heavy disclaimers throughout. Catalina widget embedded. Placeholder for recommended attorney pending Mike's coffee conversation with him.
