# SlopOS — the all-in-one AI-powered synergy platform (parody)

SlopOS is a fake, intentionally ugly startup landing page. It is a joke about AI slop,
growth hacking and dark patterns. It is not a real product.

Live site: https://slopos-5jaa6p.freebuff.site

## Honesty corner

- No real data is sent anywhere. There is no backend, no database, no analytics and no tracking.
- No emails are sent. The signup form does nothing, on purpose.
- The "Download my Slop Score" button draws a PNG in your own browser.
- The QR code is a static SVG that points at the live site.
- Everything is client-side: HTML, CSS and one JavaScript file.

## What is in the box

- `public/index.html` — the main page: hero, features, testimonials, pricing, FAQ, slop generator, Slop Score, footer.
- `public/styles.css` — the "design system" (trust the process).
- `public/script.js` — all the fake interactivity: popups, wheel, chat with Kyle, roast mode, slop levels,
  Calm Mode, High Contrast, Enterprise Mode, reduce motion, bad translations, the secret Tasteful Mode,
  the fake AI agent cursor, the live compute bill, the Slop Score and the QR share panel.
- `public/404.html` — the fake "page not found" page (says the AI deleted the page).
- `public/roadmap.html` — the fake roadmap and changelog. Every release removes slop and adds more slop.
- `public/assets/` — mascot image (WebP), social card, favicon, QR code.
- `worker.js` — a tiny Cloudflare Worker that serves the static files and shows `404.html` for missing pages.
- `freebuff-site.json` — the site manifest.

## Hidden controls (all in the bottom-left dock)

- **Calm Mode** — turns off popups, sound, toasts and motion.
- **High Contrast** — black and white, readable, no motion.
- **Enterprise** — fake SOC 2 badges, navy and gold.
- **Reduce Motion (real)** — a switch that truly stops animations, trails and the agent cursor.
- **Bad translation** — French, German, Spanish, Japanese and "AI English", all badly translated.
- **More slop!** — five extra levels of bad design.

Secret: type `tasteful` on your keyboard (not in an input). The site becomes clean and calm for 10 seconds,
then the slop comes back. The hint is in the footer.

## Run it locally

Just open `public/index.html` in a browser. Or serve the folder:

```sh
cd public
python3 -m http.server 8000
```

To test the Worker 404 handling locally (needs Wrangler):

```sh
npx wrangler dev
```

Then open http://localhost:8787/ and http://localhost:8787/sitemap (the second one should show the 404 page).

## Deploy

This is a static site on Freebuff Sites. Deploy with the manifest `freebuff-site.json`; the Worker serves
`public/` from `env.ASSETS` and returns `404.html` with status 404 for unknown page paths.

## Disclaimer

SlopOS is a parody. "Kyle", "SynergyBot", "Greg", the 47 cookies, the 300 switches and the 69,420 online
visionaries are all made up. Any resemblance to real products is a joke, not an endorsement.
