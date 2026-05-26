#!/usr/bin/env python3
"""Generate the 13 visa result pages from data/visas.json.

Re-run any time data/visas.json changes (e.g., when SMMLV updates each January).

Usage: python3 scripts/build-result-pages.py
"""
import json
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_PATH = ROOT / "data" / "visas.json"

def esc(s):
    """Lightweight HTML escape."""
    if s is None:
        return ""
    return str(s).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")

def fmt_cop(n):
    """Format a COP figure with thousands separators using periods (Colombian convention)."""
    if n is None:
        return ""
    s = f"{int(n):,}"
    return s.replace(",", ".")

def fmt_usd(n):
    if n is None:
        return ""
    return f"USD ${int(n):,}"

def list_items(items):
    if not items:
        return ""
    return "".join(f"<li>{esc(x)}</li>" for x in items)

def render_page(visa, meta):
    vid = visa["id"]
    code = visa["code"]
    cls = visa["class"]
    name = visa["name"]
    short = visa["short"]
    summary = visa["summary"]
    duration = visa["duration"]
    builds_to_r = visa.get("builds_to_r", False)
    years_to_r = visa.get("years_to_r")
    income_required = visa.get("income_required", False)

    # Title and SEO
    title = f"{name} (Colombia, {meta['year']}) · Requirements, Income Threshold, Fees"
    description = f"{summary} 2026 thresholds, required documents, fees in USD, processing time, and path to residency."
    canonical = f"https://visa.colguides.com{visa['url']}"

    # Badge class
    badge_cls = {"V": "v", "M": "m", "R": "r", "PIP": "pip"}.get(cls, "")

    # Build fact grid
    facts = []
    facts.append(("Duration", duration, None))
    if income_required and visa.get("income_floor_cop"):
        facts.append((
            "Income floor (2026)",
            f"{fmt_cop(visa['income_floor_cop'])} COP / month",
            f"about {fmt_usd(visa['income_floor_usd'])} at current TRM · {visa['income_floor_smmlv']}x SMMLV"
        ))
    if visa.get("investment_floor_cop"):
        facts.append((
            "Investment floor",
            f"{fmt_cop(visa['investment_floor_cop'])} COP",
            f"about {fmt_usd(visa['investment_floor_usd'])} · {visa['investment_floor_smmlv']}x SMMLV"
        ))
    if visa.get("fees", {}).get("study_usd") is not None:
        fees_text = f"{fmt_usd(visa['fees']['study_usd'])} study + {fmt_usd(visa['fees']['issuance_usd'])} issuance"
        facts.append(("Government fees", fees_text, None))
    elif visa.get("fees", {}).get("entry_usd") is not None:
        if visa["fees"]["entry_usd"] == 0:
            facts.append(("Entry fee", "Free", "Some travelers pay airport tax via ticket."))
        if visa["fees"].get("extension_cop_range"):
            lo, hi = visa["fees"]["extension_cop_range"]
            facts.append(("Extension fee", f"{fmt_cop(lo)} to {fmt_cop(hi)} COP", "Set by annual Migracion resolution."))
    if visa.get("processing_time"):
        facts.append(("Processing time", visa["processing_time"], None))
    if builds_to_r:
        if years_to_r:
            facts.append(("Path to R", f"{years_to_r} years on this visa", "Renewals stack toward residency."))
    else:
        facts.append(("Path to R", "Not a path to residency", "Switch to an M visa to build toward R."))

    facts_html = "".join(
        f'<div class="fact"><div class="fact-label">{esc(label)}</div>'
        f'<div class="fact-value">{esc(value)}'
        f'{f"<small>{esc(sub)}</small>" if sub else ""}'
        f'</div></div>'
        for label, value, sub in facts
    )

    # Best for
    best_for = visa.get("best_for", "")
    best_for_html = f'<p><strong>Best for:</strong> {esc(best_for)}</p>' if best_for else ""

    # Income section
    income_section = ""
    if income_required:
        accepted = visa.get("accepted_income_sources", [])
        excluded = visa.get("excluded_income_sources", [])
        income_section = (
            f'<h2 id="income">Income requirement</h2>'
            f'<p>The 2026 floor is <strong>{fmt_cop(visa["income_floor_cop"])} COP per month</strong> '
            f'(about {fmt_usd(visa["income_floor_usd"])} at current TRM). '
            f'This is {visa["income_floor_smmlv"]}x the Colombian minimum monthly wage (SMMLV), '
            f'which the government adjusts each January.</p>'
        )
        if accepted:
            income_section += f'<h3>Accepted income sources</h3><ul>{list_items(accepted)}</ul>'
        if excluded:
            income_section += f'<h3>Does not qualify</h3><ul>{list_items(excluded)}</ul>'

    # Documents
    docs_section = ""
    if visa.get("documents"):
        docs_section = (
            f'<h2 id="documents">Required documents</h2>'
            f'<ul>{list_items(visa["documents"])}</ul>'
        )

    # Fees
    fees_section = ""
    f = visa.get("fees", {})
    if f.get("study_usd") is not None:
        fees_section = (
            f'<h2 id="fees">Government fees</h2>'
            f'<table>'
            f'<tr><th>Fee</th><th>Amount</th></tr>'
            f'<tr><td>Study fee (paid at submission)</td><td>{fmt_usd(f["study_usd"])}</td></tr>'
            f'<tr><td>Visa issuance fee (paid on approval)</td><td>{fmt_usd(f["issuance_usd"])}</td></tr>'
            f'</table>'
            f'<p class="small">All Cancilleria fees are payable by credit card during the online application.</p>'
        )

    # After approval (cedula, etc.)
    after_section = ""
    aft = visa.get("after_approval")
    if aft:
        cedula_lo, cedula_hi = aft.get("cedula_cost_cop_range", [None, None])
        after_section = (
            f'<h2 id="after">After you are approved</h2>'
            f'<p>Once your visa is granted, you have <strong>{aft.get("register_within_days", 15)} days</strong> '
            f'after entering Colombia (or after approval if applying in-country) to:</p>'
            f'<ul>'
            f'<li>Register with Migracion Colombia (the RNE · registro de extranjeros). Free.</li>'
        )
        if aft.get("cedula_required"):
            after_section += (
                f'<li>Apply for your <strong>cedula de extranjeria</strong>. '
                f'The fee is set annually by Migracion and sits in the {fmt_cop(cedula_lo)} to {fmt_cop(cedula_hi)} COP range in 2026. '
                f'Card arrives in 10 to 15 business days.</li>'
            )
        if aft.get("eps_eligible"):
            lo, hi = aft.get("eps_typical_monthly_usd_range", [None, None])
            after_section += (
                f'<li>You become eligible for <strong>EPS</strong> Colombian national health insurance, '
                f'typically {fmt_usd(lo)} to {fmt_usd(hi)} per month (around 12.5% of declared income).</li>'
            )
        after_section += '</ul>'

    # Dependents
    dep_section = ""
    if visa.get("dependents"):
        dep_section = f'<h2 id="dependents">Dependents</h2><p>{esc(visa["dependents"])}</p>'

    # Common mistakes
    mistakes_section = ""
    if visa.get("common_mistakes"):
        mistakes_section = (
            f'<h2 id="mistakes">Common mistakes</h2>'
            f'<ul>{list_items(visa["common_mistakes"])}</ul>'
        )

    # Path to R
    path_section = ""
    if visa.get("path_to_r"):
        path_section = (
            f'<h2 id="path-to-r">Path to residency (R)</h2>'
            f'<p>{esc(visa["path_to_r"])}</p>'
        )

    # Path to citizenship (for R)
    if visa.get("path_to_citizenship"):
        path_section += (
            f'<h2 id="path-to-citizenship">Path to citizenship</h2>'
            f'<p>{esc(visa["path_to_citizenship"])}</p>'
        )

    # Renewal note (for V Nomad)
    renewal_section = ""
    if visa.get("renewal"):
        renewal_section = (
            f'<h2 id="renewal">Renewal</h2>'
            f'<p>{esc(visa["renewal"])}</p>'
        )

    # Medellin schools (for V Student)
    schools_section = ""
    if visa.get("medellin_friendly_schools"):
        schools_section = (
            f'<h2 id="schools">Medellin schools that issue accepted letters</h2>'
            f'<ul>{list_items(visa["medellin_friendly_schools"])}</ul>'
            f'<p class="small">Each of these schools can issue the acceptance letter in the specific format Cancilleria accepts. Ask for the visa-letter version when you enroll.</p>'
        )

    # Skip to R note (for M Investor)
    skip_to_r_note = ""
    if visa.get("skip_to_r_cop"):
        skip_to_r_note = (
            f'<div class="callout"><strong>Skip the M step.</strong> '
            f'A property purchase at {fmt_cop(visa["skip_to_r_cop"])} COP (about {fmt_usd(visa["skip_to_r_usd"])}, '
            f'{visa["skip_to_r_smmlv"]}x SMMLV) qualifies you for the R Resident visa directly, '
            f'skipping the 5-year wait on M Investor.</div>'
        )

    # Extension note (for PIP-5)
    extension_section = ""
    if visa.get("extendable"):
        ext_lo, ext_hi = visa.get("extension_fee_cop_range", [None, None])
        extension_section = (
            f'<h2 id="extension">Extension</h2>'
            f'<p>The PIP-5 can be extended once for an additional <strong>{visa["extension_days"]} days</strong>. '
            f'The fee in 2026 sits in the {fmt_cop(ext_lo)} to {fmt_cop(ext_hi)} COP range, set by annual Migracion resolution. '
            f'In Medellin, you can extend at the Migracion office at Calle 19 #80A-40 in Belen.</p>'
            f'<p>You cannot exceed 180 days total in a calendar year on PIP-5 + extension. After that, you must leave or apply for a visa.</p>'
        )

    # Next visa options (for PIP-5)
    next_options_section = ""
    if visa.get("next_visa_options"):
        options_html = ""
        for v_id in visa["next_visa_options"]:
            options_html += f'<li><a href="/{v_id}/">{esc(v_id)}</a></li>'
        next_options_section = (
            f'<h2 id="next-step">Staying longer? Look at these visas</h2>'
            f'<ul>{options_html}</ul>'
        )

    # Qualification paths (for R)
    qual_section = ""
    if visa.get("qualification_paths"):
        qual_section = (
            f'<h2 id="qualify">How you qualify for R</h2>'
            f'<ul>{list_items(visa["qualification_paths"])}</ul>'
        )

    # Build wizard return link
    wizard_callout = '''<div class="callout" id="from-wizard" style="display:none">
    <strong>From the wizard.</strong> Based on your answers, this is the visa that fits your situation. The details below are for the 2026 rules.
  </div>'''

    # Schema.org for this visa
    schema_offers = ""
    if income_required:
        schema_offers = f',"eligibilityToWorkRequirement": "Monthly income of at least {visa["income_floor_smmlv"]}x SMMLV ({fmt_cop(visa["income_floor_cop"])} COP, approximately {fmt_usd(visa["income_floor_usd"])})"'

    schema_jsonld = f'''{{
  "@context": "https://schema.org",
  "@type": "Service",
  "serviceType": "Visa information and guidance",
  "name": "{esc(name)}",
  "description": "{esc(summary)}",
  "url": "{canonical}",
  "areaServed": {{
    "@type": "Country",
    "name": "Colombia"
  }},
  "provider": {{
    "@type": "Organization",
    "name": "Colombian City Guides",
    "url": "https://colguides.com"
  }}
}}'''

    # Final HTML assembly
    html = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>{esc(title)} · Colombia Visa Wizard</title>
<meta name="description" content="{esc(description)}" />
<link rel="canonical" href="{esc(canonical)}" />
<meta property="og:title" content="{esc(name)} (Colombia, {meta['year']})" />
<meta property="og:description" content="{esc(description)}" />
<meta property="og:url" content="{esc(canonical)}" />
<meta property="og:type" content="article" />
<meta property="og:image" content="https://visa.colguides.com/img/og-default.svg" />
<meta property="og:image:type" content="image/svg+xml" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="theme-color" content="#1f1a14" />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
<link rel="stylesheet" href="/css/site.css" />

<script type="application/ld+json">
{schema_jsonld}
</script>
</head>
<body>

<div class="pb-top">
  <div class="pb-wrap">
    <div>English-speaking concierge in Colombia · free tool from the .guide network</div>
    <div>
      <a href="https://wa.me/573103250953" target="_blank" rel="noopener">WhatsApp +57 310 325 0953</a>
    </div>
  </div>
</div>

<header class="site-pb">
  <div class="pb-wrap">
    <a class="pb-brand" href="/">visa<span class="pb-dot">.</span>colguides</a>
    <nav class="pb-nav" aria-label="Primary">
      <a href="/" data-nav>Wizard</a>
      <a href="/#all-visas" data-nav>All visa types</a>
      <a href="https://medellin.guide/guides/visas-colombia" target="_blank" rel="noopener">Full guide</a>
    </nav>
  </div>
</header>

<main>

<section class="result-header">
  <div class="result-header-inner">
    <div class="breadcrumb">
      <a href="/">Wizard</a> &gt; {esc(short)}
    </div>
    <span class="result-badge {badge_cls}">{esc(cls)} visa</span>
    <h1>{esc(name)}</h1>
    <p class="result-summary">{esc(summary)}</p>
  </div>
</section>

<div class="container">

  {wizard_callout}

  <div class="callout warn">
    <strong>Not legal advice.</strong> The numbers below reflect the rules in effect in {meta['year']}. Verify current thresholds at <code>cancilleria.gov.co</code> before applying. Always work with a licensed Colombian immigration attorney.
  </div>

  {best_for_html}

  <div class="fact-grid">
    {facts_html}
  </div>

  {skip_to_r_note}

  {income_section}

  {docs_section}

  {fees_section}

  {extension_section}

  <h2 id="process">How to apply</h2>
  <ol>
    <li><strong>Gather documents.</strong> All foreign-issued documents (birth certificates, marriage certificates, pension letters) must be apostilled in the country of issue and translated into Spanish by a translator registered with the Colombian Ministry of Foreign Relations.</li>
    <li><strong>Create an account</strong> at <code>visas.cancilleria.gov.co</code>.</li>
    <li><strong>Start the application.</strong> Select this visa type. Upload PDFs (max 2MB each, readable scans, not phone photos).</li>
    <li><strong>Pay the study fee</strong> by credit card.</li>
    <li><strong>Wait for review.</strong> Processing is typically 5 to 30 business days. You may receive a <em>requerimiento</em> (request for more documents). Respond within 30 days.</li>
    <li><strong>Pay the issuance fee</strong> once approved.</li>
    <li><strong>Download the visa PDF.</strong> It arrives by email. Print it.</li>
    <li><strong>Register with Migracion Colombia</strong> within 15 days, and apply for your cedula de extranjeria. In Medellin, Migracion is at Calle 19 #80A-40 in Belen.</li>
  </ol>

  {after_section}

  {dep_section}

  {renewal_section}

  {path_section}

  {schools_section}

  {qual_section}

  {next_options_section}

  {mistakes_section}

  <div class="catalina-block">
    <h3>Have questions about your situation?</h3>
    <p>Chat with Catalina, our concierge. She can answer follow-up questions and connect you with a Medellin-based immigration attorney when you are ready to apply.</p>
    <a href="https://wa.me/573103250953" class="pb-btn pb-gold" target="_blank" rel="noopener">WhatsApp Catalina</a>
  </div>

  <div class="attorney-block">
    <h3>When you are ready to apply</h3>
    <p>We work with a Medellin-based immigration attorney who is bilingual and reliable. He handles the application end-to-end, including the appointment at Migracion. Mike has used his services personally.</p>
    <p><em>Attorney details available on request · contact us via WhatsApp or email.</em></p>
    <p style="margin-top:1rem"><a href="mailto:hello@medellin.guide?subject=Visa%20attorney%20referral%20·%20{esc(short).replace(" ", "%20")}">Email us for the referral &rarr;</a></p>
  </div>

  <p class="small mt-2">Last updated: {meta['updated']}. The 2026 SMMLV (Colombian minimum monthly wage) is {fmt_cop(meta['smmlv_cop'])} COP. All income floors on this page are multiples of that figure.</p>

</div>

</main>

<footer class="site-pb-foot">
  <div class="pb-wrap">
    <div class="pb-grid">
      <div>
        <a class="pb-brand" href="/" style="color:var(--pb-bg)">visa<span style="color:var(--pb-gold)">.</span>colguides</a>
        <p style="max-width:300px;margin-top:14px">A free public tool from the Colombian City Guides network. English-speaking concierge for visitors and expats in Medellin, Barranquilla, and Cartagena.</p>
        <p style="margin-top:14px"><a href="https://wa.me/573103250953" target="_blank" rel="noopener">+57 310 325 0953</a><br /><a href="mailto:hello@medellin.guide">hello@medellin.guide</a></p>
      </div>
      <div>
        <h5>All visa types</h5>
        <ul>
          <li><a href="/pip5/">PIP-5 Tourist</a></li>
          <li><a href="/v-nomad/">V Digital Nomad</a></li>
          <li><a href="/m-pensionado/">M Pensionado</a></li>
          <li><a href="/m-rentista/">M Rentista</a></li>
          <li><a href="/m-investor/">M Investor</a></li>
          <li><a href="/m-partner/">M Partner</a></li>
          <li><a href="/r-resident/">R Resident</a></li>
        </ul>
      </div>
      <div>
        <h5>The .guide network</h5>
        <ul>
          <li><a href="https://medellin.guide" target="_blank" rel="noopener">medellin.guide</a></li>
          <li><a href="https://barranquilla.guide" target="_blank" rel="noopener">barranquilla.guide</a></li>
          <li><a href="https://thecartagena.guide" target="_blank" rel="noopener">thecartagena.guide</a></li>
          <li><a href="https://medellin.guide/guides/visas-colombia" target="_blank" rel="noopener">Full visa guide</a></li>
        </ul>
      </div>
    </div>
    <div class="pb-legal">
      <span>&copy; <span data-year>2026</span> Norte Sur Consulting S.A.S. · Built in Medellin.</span>
      <span>Not legal advice. Always verify with Cancilleria before applying.</span>
    </div>
  </div>
</footer>

<script>
// Show the "from wizard" callout if the URL has from=wizard
(function () {{
  var qs = new URLSearchParams(location.search);
  if (qs.get('from') === 'wizard') {{
    var el = document.getElementById('from-wizard');
    if (el) el.style.display = '';
  }}
}})();
</script>
<script src="/js/site.js" defer></script>
<script src="https://catalina.medellin.guide/widget.js" defer></script>

</body>
</html>'''

    return html

def main():
    if not DATA_PATH.exists():
        print(f"ERROR: {DATA_PATH} not found", file=sys.stderr)
        sys.exit(1)

    with open(DATA_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)

    meta = data["meta"]
    visas = data["visas"]

    written = 0
    for vid, visa in visas.items():
        out_dir = ROOT / vid
        out_dir.mkdir(parents=True, exist_ok=True)
        out_path = out_dir / "index.html"

        html = render_page(visa, meta)

        # Em-dash safety check
        if "—" in html or "–" in html:
            print(f"ERROR: em or en dash found in generated HTML for {vid}", file=sys.stderr)
            sys.exit(1)

        with open(out_path, "w", encoding="utf-8") as f:
            f.write(html)

        written += 1
        print(f"  ✓ {out_path.relative_to(ROOT)}")

    print(f"\nWrote {written} result pages.")

if __name__ == "__main__":
    main()
