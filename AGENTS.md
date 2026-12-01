# Doodle Developers

International-facing digital product engineering company. Build the product website from this project's approved brand strategy, keyword workbooks, and product evidence.

## Documentation index

- [Current implementation state](docs/STATUS.md): what's built, verification, and unresolved items. Read before project work.
- [Backlog](docs/BACKLOG.md): decided, unbuilt routes and their workbook references.
- [Decisions](docs/decisions/): numbered records of settled project scope.
- [Brand foundation](docs/Doodle%20Developers%20%E2%80%94%20Brand%20Foundation%20%26%20Positioning.md): positioning, identity, and voice.
- [Website content and SEO specification](docs/Doodle%20Developers%20%E2%80%94%20Website%20Content%2C%20Information%20Architecture%20%26%20SEO%20Specification.md): routes, content, and search intent.
- [International strategy workbook](docs/Doodle_Developers_International_SEO_Brand_Website_Strategy_2026.xlsx): keyword ownership and launch sequence.
- [Saudi strategy update workbook](docs/Doodle_Developers_International_Strategy_Saudi_Update_2026.xlsx): market update and supporting research.
- [Content and CMS standards](docs/content-and-cms-standards.md): authoring and verification requirements; apply only standards that fit this project.
- [Archive](docs/archive/): preserved prior placeholder and historical material; never treat as current implementation.

## Stack

- Astro static output; homepage copy and metadata use a validated Astro Content Collection.
- Pages CMS editor fields are declared in `.pages.yml` and checked against the content entry during `npm run check`.
- Node.js `>=22.23.4`; verify with `node --version` before running Astro directly.
- `npm run check` validates Astro content/types and the CMS field map. `npm run build` generates static output in `dist/`.

## Project invariants

- Keep Doodle's brand, keyword mapping, claims, and project scope separate from RestaBee.
- Preserve the original strategy and research workbooks. Do not edit or replace their source files.
- Keep the previous placeholder in `docs/archive/placeholder-site/`; the archive is not served.
- Credit FlowAd and MedicSutra as: “Engineered by Doodle Developers. Operated by Cloudemy.”
- WOW Fashions and SazCars may appear as selected project examples. Link their existing Cloudemy stories; do not create dedicated Doodle case-study pages for them.
- Base public product and security statements on approved project materials or current product evidence. Refer to security frameworks as engineering references; do not imply certification or blanket compliance.
- Before implementing a route, map its workbook keywords and supported claims, define its collection schema/content/CMS fields, and plan shared navigation/footer, imagery, SEO, accessibility, and performance checks.
- Keep changes unstaged. Do not run Git add, commit, push, reset, checkout, restore, or stash.
