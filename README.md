# Eltavine Personal Page

An Astro single-page site typeset as a two-column technical paper in the IEEE manner: running head, title block, abstract and index terms, numbered sections, tables with captions above and figures with captions below, footnotes, and a reference list. One serif face, black on white (reversed in the dark theme), one blue for links, no motion. Every section is static HTML; JavaScript only adds the theme toggle, the email reveal, the fingerprint copy button, and an optional refresh of the star counts.

## Commands

```sh
pnpm install
pnpm dev               # local dev server
pnpm build             # static build into dist/
pnpm preview           # serve dist/
pnpm check             # astro check (strict TypeScript) + Pages Function types
pnpm test              # Vitest unit tests
pnpm test:e2e          # Playwright across 1440 / 834 / 390 / 320 px (runs against `pnpm preview`)
pnpm format            # Prettier (with prettier-plugin-astro)
pnpm snapshot:github   # refresh src/content/snapshots/github.json (set GITHUB_TOKEN for star history; Node 22.18+)
pnpm verify            # everything CI runs, in order
```

Locally, Playwright drives the installed Microsoft Edge; set `PW_CHANNEL=chrome` or run `pnpm exec playwright install chromium` to use something else. CI always uses Playwright's Chromium.

## How the code is organised

```
src/
  content.config.ts      Collections and their Zod schemas (projects, stack, stackGroups, about, repos)
  content/               The words: one YAML per project, stack registry and groups, about.mdx, GitHub snapshot
  content/loaders/       Custom content loader that pulls GitHub stats (Octokit) with a snapshot fallback
  config/site.ts         Typed singletons: profile, contact, navigation, section copy, footer
  lib/                   Pure, framework-free, unit-tested logic (no DOM, no Astro)
    diagram.ts           One geometric renderer for every drawing: block diagrams, interface sketches, charts
    star-chart.ts        Star history as a Diagram (axes, ticks, one accent line)
    randomart.ts         OpenSSH's drunken-bishop walk (tested against an OpenSSH vector)
    github.ts            Stats + star-history sampling, snapshot merge
    ascii-card.ts, format.ts, events.ts
  ui/                    Paper primitives: SectionHead (numbered heading), Diagram (inline SVG), ui.css
  features/<name>/       One folder per part of the paper: Component.astro + feature.css + *.element.ts
  styles/                tokens and base; cascade order set once in Layout
  pages/                 index, 404, and build-time artifacts: og.png, apple-touch-icon.png, card.txt
functions/index.ts       Cloudflare Pages Function: `curl eltavine.com` gets the ASCII postcard
tests/unit, tests/e2e    Vitest and Playwright
```

How the paper numbers itself:

- **Sections** take their roman numeral from the order of `navigation` in `src/config/site.ts`; reorder the list and the headings follow.
- **Projects** are the subsections of the first section. `src/features/projects/catalog.ts` gives each one its letter (`I-A`), figure number, and, when it has a public repository, its number in the reference list. Table I, the stack table's superscript letters, the About cross-references, and the references all read from that one catalog.
- **Figures** have a panel (a), the project's block diagram, and a panel (b): the star history when a repository has enough of one, otherwise the project's interface sketch (`src/features/projects/figures.ts`).
- **References** follow the IEEE form for software kept online: the year comes from the repository's last push and the access date from when its stats were read.
- **Cross-references** (`Table I`, `Fig. 2(a)`, `[3]`, footnote marks) are links, and the label they land on takes the link colour.
- **Footnotes** are listed under `footnotes` in `about.mdx` and numbered in that order; `<Footnote id="…" />` places the mark and fails the build on an unknown id.

Conventions that keep features decoupled:

- **Custom elements** carry all client behaviour. Any `src/features/*/*.element.ts` is registered automatically by `src/scripts/elements.ts`; nothing needs wiring.
- **CSS layers** (`tokens, base, ui, features, overrides`) are declared in the first inline `<style>` of the layout, so bundle order can never flip them. Feature CSS lives next to its component and wraps itself in `@layer features`. The print stylesheet is unlayered, so it overrides every layer.
- **Type:** STIX Two Text is the only web font; figure labels use the system sans and monospace stacks. Links are set in colour alone, underlined only on hover and focus, so the two accent blues in `tokens.css` are chosen to stand 3:1 off the surrounding text. It is subset to printable ASCII plus the handful of marks listed in `astro.config.mjs`; anything else falls back to the system serif, so add a glyph there before using it in copy.

## Adding things

- **A project:** add `src/content/projects/<id>.yaml` (the schema in `content.config.ts` lists every field; `stack` entries must exist in the stack registry). Optionally add `sketch` and `wireframe` (files in `src/features/sketches/diagrams/`) for the figure, and `github: owner/name` for build-time stats and a reference entry; then run `pnpm snapshot:github` so offline builds know the repository.
- **A stack item or group:** `src/content/stack/items.yaml` and `groups.yaml`. A group is one row of Table II.
- **A drawing:** a new file in `src/features/sketches/diagrams/` exporting a `Diagram`. Give it a `description` (the SVG's accessible text) and a short `caption` (the panel's part of the figure caption). Mark at most one or two items `accent`.
- **A working rule:** an entry under `rules` in `about.mdx`, set like a numbered statement ("Rule 1 (Keep it local):"); `evidence` names the project and figure panel it cites, and the build fails if that panel does not exist.
- **A feature:** a folder under `src/features/`, rendered from `src/pages/index.astro`. Add `*.element.ts` for behaviour.

## GitHub numbers

Star and fork counts and the star-history chart are fetched at build time by the `repos` content loader and written into the HTML, so a visitor never waits on (or is rate-limited by) GitHub. The loader falls back to `src/content/snapshots/github.json` when the API is unreachable, and `GITHUB_OFFLINE=1` skips the network entirely. Listing stargazers needs a token: without `GITHUB_TOKEN` only counts refresh and the committed history is carried forward. In the browser, `repo-stats` may refresh the counts from the public API at most every six hours and stays silent if that fails.

## Performance and fallbacks

- The page is one HTML file with its CSS and script inlined, plus two font files. There is no animation library and no icon set.
- All figures are inline SVG drawn at build time; nothing is rasterised and nothing loads late, so the layout never shifts.
- The live star refresh starts only after `load` and an idle moment. Hashed assets are cached immutably via `public/_headers`.
- Prose is justified and hyphenated in two columns from 48rem up, one column below that, and set ragged-right under 30rem where justified lines would open rivers. Table I scrolls inside its own region on narrow screens; Table II stacks each row.
- Printing gives an A4 two-column paper without the navigation and buttons. An email address that was not revealed on screen is left off the paper as well.

Without JavaScript all content stays readable in the theme the system asks for; the email stays hidden because only script assembles it, and the theme toggle and copy button do not appear.

## Deployment

Cloudflare Pages builds this project from the linked GitHub repository:

- Framework preset: `Astro`, build command `pnpm build`, output directory `dist`
- Node version comes from `.node-version` (24); remove any older `NODE_VERSION` override in the Pages settings
- Environment variables: `GITHUB_TOKEN` (a fine-grained token with public read access) for star history; optional `SITE_URL` (defaults to `https://eltavine.com`)
- The `functions/` directory is picked up automatically; only `/` is routed through the Function

To keep counts fresh without commits, create a deploy hook in Cloudflare Pages and store it as the `CLOUDFLARE_DEPLOY_HOOK` repository secret; `.github/workflows/refresh-stats.yml` triggers it daily. CI (`.github/workflows/ci.yml`) runs `pnpm verify`'s steps on every push and pull request, and Dependabot proposes grouped dependency updates weekly. Dependencies are pinned exactly (`saveExact`), pnpm is pinned via `packageManager`, and pnpm's minimum release age guards against freshly published packages.
