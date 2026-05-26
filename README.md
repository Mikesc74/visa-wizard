# visa-wizard

Free Colombian visa wizard. Hosted at `visa.colguides.com`. Part of the Colombian City Guides network.

## What it is

A useful free tool that walks visitors through 5 to 7 questions and routes them to the matching Colombian visa, with the 2026 income threshold, required documents, fees, processing time, and path to residency. Top-of-funnel traffic driver for the .guide network.

## What it is not

Not a case-management system, document portal, or payment funnel. We never collect documents or money through this tool.

## Local dev

No build step needed. Open `index.html` in a browser (the wizard works), or serve locally:

```bash
cd ~/code/visa-wizard
python3 -m http.server 8080
# Visit http://localhost:8080/
```

## Updating visa rules

All visa rules live in `data/visas.json`. When Colombia announces the new SMMLV each January:

1. Update `data/visas.json`:
   - `meta.year` → new year
   - `meta.smmlv_cop` → new SMMLV
   - `meta.updated` → today's date
   - For each visa with `income_floor_cop` or `investment_floor_cop` or `skip_to_r_cop`, recompute (`smmlv * multiplier`)
2. Regenerate the 12 result pages:

```bash
python3 scripts/build-result-pages.py
```

3. Update `sitemap.xml` lastmod dates.
4. Commit and push.

## Deploy

Cloudflare Pages project name: `visa-wizard`. Custom domain: `visa.colguides.com`. Auto-deploys on push to `main`.

First-time setup (one-time, done in Cloudflare dashboard):

1. Create Pages project, connect to the GitHub repo
2. Build settings: framework `None`, build command empty, output directory `/`
3. Add custom domain `visa.colguides.com` (zone is colguides.com on Cloudflare)
4. Whitelist `visa.colguides.com` in Catalina worker's `ALLOWED_ORIGINS` so the chat widget loads

## Project layout

```
visa-wizard/
├── CLAUDE.md          # project orientation for Claude sessions
├── README.md          # this file
├── _headers           # Cloudflare Pages CSP + cache headers
├── _redirects         # legacy URL redirects
├── index.html         # the wizard
├── llms.txt           # AI crawler discoverability
├── robots.txt
├── sitemap.xml
├── css/site.css       # shared styles
├── data/visas.json    # source of truth for all visa rules
├── js/
│   ├── wizard.js      # decision tree + UI controller
│   └── site.js        # nav + utilities
├── scripts/
│   └── build-result-pages.py  # regenerates the 12 visa pages from data/visas.json
└── {visa-id}/         # one folder per visa with its result page
    └── index.html
```

## House rules (matches .guide network)

- No em dashes. Use commas, periods, colons, ` · `.
- No marketing speak.
- COP and USD are both fine on this site (audience shops in USD; the income floor IS COP-denominated).
- No fabricated case studies or testimonials.
- Heavy "not legal advice" disclaimers on every page.

## Contact

Mike Chartrand · hello@medellin.guide · WhatsApp +57 310 325 0953
