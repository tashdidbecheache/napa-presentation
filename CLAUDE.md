# TEAM NAPA presentation (React + TypeScript + Vite)

Business Communication, Topic 10, "My Co-worker Is an AI" (DIU, Section 33 (A), for Nazran Kabir).

## Project
- `npm install`, `npm run dev`, `npm run build` (output in `dist`), deploy with `npx vercel --prod`.
- `src/App.tsx`: the presentation app: screens, animations, navigation (ported from the single-file deck, `// @ts-nocheck`).
- `src/App.css`: all styles. `src/main.tsx`: mounts `<App />`.
- `src/data/slides.ts`: typed slide data (text, speakers, notes). Edit content here.
- `src/effects/`: dot field background and pointer sheen.
- `public/`: team photos, logos, Playfair font.

## Reference: napa-artifact.zip
`napa-artifact.zip` in this folder is the published Claude artifact this app was built from
(https://claude.ai/artifact/BRXRavKbyFVfDb881kjgnh). Unzip it to compare against the original:
- `napa-artifact/index.html`: the full working deck as one file, open in a browser.
- `napa-artifact/source/template.html` and `source/slides.ts`: its source.
Treat the artifact as the visual reference: the React app should look and move the same.

## Design rules for this deck
- Palette only: #013F32 deep green, #E7FE25 lime, #FDFDFD white, #161616 black. No blue, no pink, no glow.
- Letter spacing 0, centred layouts, safe margins, no overlapping elements, tight line gaps.
- Motion uses ease-in-out, never linear. Mouse-pointer animations are welcome.
- No long dashes in visible text. Slides move sideways as whole cards (arrows/buttons at the bottom).
