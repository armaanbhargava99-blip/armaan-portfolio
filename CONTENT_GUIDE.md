# Content guide

Nearly everything you edit lives in **`src/content/`**. Those files hold plain typed data with no layout or animation code. Types live in `src/types/index.ts` (site) and `src/lib/cases/types.ts` (case engine). `npm run typecheck` catches typos with a line number.

## 0. Running

```bash
npm run dev        # http://localhost:3000
npm run build      # production build: run before publishing
npm run typecheck
npm run lint
```

Portable Node: PowerShell `$env:Path = "$PWD\.tools\node;$env:Path"` · Git Bash `export PATH="$PWD/.tools/node:$PATH"`.

## 1. Where the content lives

| What | File |
| --- | --- |
| Name, positioning, education, intro, LinkedIn | `src/content/profile.ts` |
| StuDeals and CRY India | `src/content/experience.ts` |
| Leadership and events (text only) | `src/content/leadership.ts` |
| Credentials and the Nipun Talwar testimonial | `src/content/credentials.ts` |
| WIRO.IN and MS.FITS MEDIA (text and screenshot paths) | `src/content/projects.ts` |
| Contact (LinkedIn only) | `src/content/contact.ts` |
| Nav labels | `src/content/site.ts` |
| The 10 case studies: order, question, context, status, brand theme | `src/content/cases/index.ts` |
| Zomato's hand-built interactive script | `src/content/cases/01-zomato.ts` |
| Generated outlines for the other nine | `src/content/cases/source/*.json` |

## 2. Rules for what goes public

- **Private evidence stays private.** The internship letter, certificates, recommendation screenshot and original CV are in `Armaan_Portfolio_Kit/private_sources/`. That folder is git-ignored and must never be copied into `public/`. Credentials appear as typed metadata only (with bullet points in `credentials.ts`). The CRY ₹5,000 figure is credited to the CV and its proof is not published.
- **CV:** not linked on the site (removed at Armaan's request on 23 Dec 2026). A copy with the phone number removed is kept in `Armaan_Portfolio_Kit/redacted/` (git-ignored). If a download is wanted again, copy it to `public/documents/` and link it from `src/content/contact.ts`.
- **No invented** screenshots, metrics, client results, event photos or portraits. Slots without real material are left out instead of being filled with placeholders.
- **Headshot:** save the real photo as `public/images/armaan.jpg` and uncomment `portrait` in `src/content/profile.ts` (set `w`/`h` to its pixel size). It appears in About.
- **Business figures** (age, revenue, growth) belong to the businesses, not to Armaan.
- **McKinsey.org Forward** is a learning programme. Never imply employment, consultant status or accreditation.
- **Deck images** were confirmed cleared for public use (23 Dec 2026). Run `node scripts/extract-case-figures.mjs` to export them to `public/cases/<slug>/` and `src/content/cases/figures.json`. Images are attached to stages by slide number, and three images on the decision slide become the A/B/C option images. The script skips decorative strips and icons and takes alt text from each picture's name in the deck.
- **Contact** is LinkedIn and the public email (`src/content/contact.ts`). The phone number stays private. There is no form and there are no placeholder social links.

## 3. Website screenshots

`public/projects/<id>-desktop.jpg` (1440×820) and `<id>-mobile.jpg` (390×760) are live captures. They were clipped above the WIRO footer because the footer shows a personal email. When you recapture, use the same sizes, check that no personal contact details are visible, and update `capturedOn` in `projects.ts`.

## 4. Case studies

**Engine.** Every case runs on `src/components/cases/CaseEngine.tsx`. A case is a `CaseScript`, an ordered list of typed stages: `cover`, `contents`, `reveal`, `table`, `steps`, `brief`, `choice`, `branch`, `compare`, `summary`, `end` and `source`. Stage numbers match the deck's slide numbers. Readers move with the Next and Back buttons, the ← → keys, a click on the right or left half of the screen (an arrow cursor shows the direction), or a swipe on touch screens. **Builds.** Content stages build up like slide animations set to fade on click: a stage arrives with its first piece, and each move forward fades in the next (a finding, table row, step, branch point, option column or summary point). The "Think it through" question fades in last, and the move after that goes to the next stage, which fades in as a whole. Waiting pieces show as faint empty frames, so nothing shifts. "Show all" skips ahead. The cover, contents, brief, decision and closing stages arrive whole, and the decision stage never advances on a stray click or swipe. `buildTotal()` sets how many pieces a stage has.

**Status.** In `cases/index.ts`, `status: "interactive"` means the case is hand-built. `"in-progress"` shows a banner and renders the deck's own verbatim text through `scriptFromSource()` (`src/lib/cases/fromSource.ts`).

**Regenerating the outlines.** Update the kit, then run `node scripts/convert-cases.mjs`. The script reads each deck's extracted content and writes `src/content/cases/source/<slug>.json`. It detects the decision slide (the target of "Choose again" links) and the A/B/C options. Always check the result against the latest `source.pptx`.

**Decks are frozen.** As of 23 Dec 2026 the ten `source.pptx` files are final and authoritative. Scripts are written from them; no further deck changes are planned.

**Promoting a case to interactive:**
1. Copy `02-zara.ts` as a template, for example `src/content/cases/04-reliance-retail.ts`. Write the stages from the deck, with sources on every figure. Tag each stage `Reported`, `Analysis`, `Hypothetical` or `Illustrative`, and keep reported figures separate from scenarios. Fact-check the principal figures against the cited source and record the result in the file's header comment.
2. Register the script in the `scripts` map in `src/app/case-studies/[id]/page.tsx`.
3. Set `status: "interactive"` in `cases/index.ts`.
4. Give the case its own skin (below).

**Charts.** A `reveal` stage can carry `chart` (shown once every item is revealed, or after `chartAt` items). Two kinds exist in `src/components/cases/charts.tsx`: `share` (a 10×10 grid with a period switcher, for "₹X of every ₹100") and `count` (rows of glyphs, for stores, cities and similar counts). Charts take only figures already on the stage or computed from them; say how in `note`.

**Skins (one visual identity per company).** The engine owns behaviour: navigation, URL and session state, keyboard, focus, reveals, hold-to-confirm and routes. A skin owns the look. Each lives in `src/components/cases/skins/<name>.tsx` plus `<name>.css`:
- `id` becomes `data-skin` on the case root; scope every rule under `.ce[data-skin="<id>"]` so nothing leaks to other cases.
- `className` usually carries a `next/font` variable for the brand's display face.
- `render(props)` may return custom markup for any stage (Zara replaces the cover and the figures stage with hangtags). Return `undefined` to use the default layout, which the CSS then restyles. Reuse `StageHeading` so focus behaviour stays identical, and spread `build(i, revealCount)` onto each piece of a custom layout so it joins the click-by-click fade (a skin may give pieces its own entrance, as Zara does with swinging hangtags; add `data-build-i` so phones scroll a new piece into view).
- Export a wrapper (`ZaraCase`) and add it to the `skinned` map in the case page. Each skin's font, CSS and JavaScript then load only on its own case page.
- Reuse the architecture, not the look: no two cases should share a palette, typeface or signature motif.

**Brand colours** live in each case's `theme` (in `cases/index.ts`) and in its skin. Text colours must keep a 4.5:1 contrast ratio against their background. Animate only `transform` and `opacity`, and give every animation a `prefers-reduced-motion` fallback.

## 5. Site palette

The tokens are in `src/styles/tokens.css`. For text on the paper backgrounds, use `--c-accent-text` and `--c-warm-text`, not `--c-accent` or `--c-warm`, so contrast stays accessible.
