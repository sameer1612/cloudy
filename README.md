# Cloudy

A word cloud generator built with React, Vite and shadcn/ui. Source: https://github.com/sameer1612/cloudy Paste text, tune the look, copy the image.

## Run

```bash
npm install
npm run dev      # dev server
npm run build    # production build in dist/
npm run preview  # serve the build
```

## Layout

- `src/lib/tokenize.js`: counts words, applies min length, stopwords and exclude list
- `src/lib/layout.js`: spiral placement on a coarse occupancy grid (seeded, repeatable)
- `src/lib/draw.js`: palettes and canvas drawing
- `src/components/Cloud.jsx`: canvas, layout effect, hover
- `src/components/Controls.jsx`: control panel
- `src/App.jsx`: state and wiring
