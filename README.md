# My Co-worker Is an AI · TEAM NAPA

Presentation for Business Communication, Topic 10 (Daffodil International University, Section 33 (A), for Nazran Kabir), built with React, TypeScript, Vite and GSAP.

## Run it on your PC

```bash
npm install
npm run dev
```

Open the address it prints (usually http://localhost:5173).

## Controls

- Down or right arrow, Space, Enter: next slide or next step
- Up or left arrow: previous slide
- F: full screen
- N: speaker notes
- Home / End: first / last slide

## Where things live

- `src/App.tsx`: the presentation app (screens, animations, navigation)
- `src/App.css`: all styles
- `src/main.tsx`: entry point that mounts `<App />`
- `src/data/slides.ts`: all slide text, speakers and notes (typed)
- `src/effects/`: the background dot field and the pointer sheen
- `public/`: photos, logos and the Playfair font

## Push to GitHub

```bash
git init
git add .
git commit -m "TEAM NAPA presentation"
git branch -M main
git remote add origin https://github.com/<you>/napa-presentation.git
git push -u origin main
```

## Host on Vercel

In Vercel choose Add New → Project, import the GitHub repo and press Deploy. Vercel detects Vite by itself (build command `npm run build`, output folder `dist`).
