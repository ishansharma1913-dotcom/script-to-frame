# Frame Atelier

A free, unlimited **script-to-video studio** built with Next.js, Tailwind CSS, **Motion**, **Anime.js**, and **Recharts**—styled in a **Warm Editorial Studio** palette (dark charcoal, cream/sand accents, Instrument Serif headlines, and Electric Violet/Indigo highlights).

## Features

- **Landing Page (`/`)**: Animated editorial hero with a live **Anime.js** timeline preview, glowing playhead, audio waveform, and format cards.
- **Script-to-Video Studio (`/studio`)**:
  - Choose between **Short / Reels (9:16)**, **Animated Explainer (16:9)**, and **Long-Form Cinema (16:9)**.
  - Write or paste a script—each line becomes an editable storyboard scene.
  - Switch visual moods (`Warm Editorial`, `Indigo Pulse`, `Violet Noir`, `Sand & Charcoal`).
  - Optional free **Web Speech API** voiceover preview.
  - **100% Free Local WebM Export** via HTML5 Canvas + `MediaRecorder` (zero server cost, no render credits, no daily limits).
- **Render Analytics Dashboard (`/dashboard`)**: Live export trend & format breakdown charts powered by local browser storage.

## Tech Stack

- [Next.js](https://nextjs.org/) (App Router, TypeScript)
- [Tailwind CSS](https://tailwindcss.com/)
- [Motion](https://motion.dev/) (`motion/react`)
- [Anime.js](https://animejs.com/) (`v5`)
- [Recharts](https://recharts.org/) & [Lucide Icons](https://lucide.dev/)
- Pre-configured [Kokonut UI](https://kokonutui.com/) & [Bklit UI](https://bklit.com/) registries in `components.json`

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Adding Optional Kokonut UI or Bklit UI Components

This repo includes `@kokonutui` and `@bklit` in `components.json`:

```bash
npx shadcn@latest add @kokonutui/particle-button
npx shadcn@latest add @bklit/area-chart
```

## Optional AI Integrations (BYOK)

Copy `.env.example` to `.env.local` if you later want to connect external AI providers (do not commit `.env.local` to GitHub).

## License

MIT
