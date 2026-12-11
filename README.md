# pause-site

Landing page for p.ause at https://pauseand.run, served by GitHub Pages from the `main` branch root.

- `index.html`: the page (no build step).
- `CNAME`: custom domain for GitHub Pages.
- `openai-business-profile-*.html`: OpenAI business profile domain verification file. Do not edit or rename it.
- `.nojekyll`: serve files as-is.

## Design variants (in review)

Two candidate designs live in their own folders so they never touch the live root page:

- `ledger/`: dark, editorial, grid-based. Served at https://pauseand.run/ledger/ once merged.
- `machi/`: warm palette with pixel-art scenes drawn on `<canvas>`. Served at https://pauseand.run/machi/ once merged.

Each folder is self-contained (its own HTML, CSS and JS; it only shares `../favicon.svg`). Both pages carry `noindex` while we decide. The root `index.html`, `CNAME` and the OpenAI verification file are unchanged.
