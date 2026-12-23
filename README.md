# Armaan Bhargava: portfolio (Phase 2)

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind 4 · GSAP · Three.js / React Three Fiber.
Content rules and how to edit things: **[CONTENT_GUIDE.md](CONTENT_GUIDE.md)**.

```bash
# Node 20+ required. A portable Node 22 is bundled in .tools/node if Node isn't installed:
#   PowerShell: $env:Path = "$PWD\.tools\node;$env:Path"
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
node scripts/convert-cases.mjs   # regenerate case outlines from the kit's extracted deck content
```

Routes: `/` · `/case-studies` (3D staircase + catalogue) · `/case-studies/01-zomato` … `/case-studies/10-titan`.

**Private material:** `Armaan_Portfolio_Kit/` (and any `private_sources/`) is git-ignored and must never be copied into `public/`.
