# Hogwarts Owl Post

An animated owl-delivery experience with an interactive Hogwarts envelope and acceptance letter.

## Development

```bash
npm install
npm run dev
npm run build
```

The production build is generated in `dist/`.

## Key files

- `src/App.jsx` — delivery and opening animation timelines
- `src/components/Envelope.jsx` — envelope, seal, address back, and opening interactions
- `src/components/Letter.jsx` — acceptance letter presentation
- `src/components/Art.jsx` — crest, seal, castle, and feather artwork
- `src/scene/owl.js` — Three.js owl
- `src/scene/sky.js` — sky effects
- `src/lib/sound.js` — scene sound effects and music controls
- `public/assets/` — letter, crest, and music assets
