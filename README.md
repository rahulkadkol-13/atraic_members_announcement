# ATRAIC AI Club — Selected Members 2026–27

An animated minimal dark showcase webpage congratulating and welcoming the newly selected **2026–27** members of **ATRAIC AI Club** at **Atria IT**.

## Highlights

- **51 Selected Members** (`39` Technical Team, `12` Non-Technical Team) parsed from [`Selected_members_26-27 - Sheet1.csv`](./Selected_members_26-27%20-%20Sheet1.csv).
- **Live Search & Filtering**: Instant search across name, branch, year, and team (`Ctrl+K` / `Cmd+K`), plus Team, Year, and Branch filters.
- **Welcome Spotlight Modal**: Click or activate any member card for a personalized congratulatory card.
- **Faculty Coordinator**: Features **Mr. Shaik Sayeed** (Asst. Prof, Dept of CSE(DS), Atria IT).
- **Zero-Build Static Architecture**: Works directly over HTTP/HTTPS or locally via `index.html`.

## Project Structure

- `index.html` — Page layout, hero logo, filter bar, member sections, faculty coordinator card, and spotlight modal
- `styles.css` — Dark theme tokens (`#0a0a0a`, `#40dda4`, `#1f1f1f`), dot pattern, and reveal/shimmer animations
- `app.js` — Roster rendering, filtering, keyboard shortcuts, scroll-reveal observer, and active nav tracking
- `data/members.json` & `data/members.js` — Generated member datasets
- `scripts/build-members.mjs` — Node script that parses the first four CSV columns (`Name, Branch, Year, Team`)
- `Atraic_logo.png` — ATRAIC wordmark displayed in the hero and favicon

## Updating Members from CSV

After updating `Selected_members_26-27 - Sheet1.csv`, regenerate the data files:

```bash
node scripts/build-members.mjs
```

## Local Preview & Deployment

Serve the folder with any static server (for example `npx serve .` or `python -m http.server 4173`), or deploy the repository root directly to GitHub Pages, Vercel, or Netlify with no build step required.
