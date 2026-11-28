# roimodeling.com

ROI Modeling — loyalty ROI calculators, a Prestige Web Experts company.
Static site, no build step. Hosted on Cloudflare Pages, deployed from this repo.

- `index.html` — home page
- `calculator.html` — the Loyalty ROI Calculator (Active deal / Cold outreach modes, Reasonableness Ladder™, 5-year outlook, PDF via print)
  - `?embed=1` — chrome-free version for iframes on a vendor's site
  - `?mode=outreach&brand=Acme` — prospecting mode with a pre-filled brand
  - share links carry the model in the URL hash (`#s=...`)
- `assets/engine.js` — the single calculation engine (also runs in Node for tests)
- `assets/glass.js` — the translucent 3D glass illustrations (pure CSS 3D)

Embed snippet:
```html
<iframe src="https://roimodeling.com/calculator.html?embed=1" width="100%" height="1100" style="border:0"></iframe>
```

Cloudflare Pages settings: framework preset **None**, build command **(blank)**, output directory **/**.
Contact form opens a pre-filled email to hello@roimodeling.com (set up Cloudflare Email Routing for the domain).
