# Hogwarts Owl Post

An immersive, responsive Hogwarts-style owl delivery experience built with React, GSAP, and Three.js. An owl carries an envelope across a moonlit scene, then the recipient can inspect the envelope, flip it to view the address, break the seal, and unfold the acceptance letter.

## Features

- Animated Three.js owl delivery with a skip-flight option
- Interactive wax seal and envelope opening sequence
- Envelope flip that reveals a handwritten-style destination address
- Full-screen acceptance letter presented as parchment
- Responsive desktop, mobile, and landscape layouts
- Night sky, mist, particles, feather, and parchment effects
- Optional **Hedwig's Theme** music and scene sound effects
- Reduced-motion support

## Tech Stack

- React 19
- Vite
- GSAP
- Three.js
- Web Audio API
- CSS 3D transforms

## Getting Started

### Prerequisites

- Node.js 18 or newer
- npm

### Installation

```bash
npm install
```

### Run Locally

```bash
npm run dev
```

Open the local address printed by Vite, normally `http://localhost:5173`.

### Production Build

```bash
npm run build
```

Vite produces a single-page build in `dist/`. The project uses `vite-plugin-singlefile`, so assets suitable for static hosting are bundled into the page.

To preview the build locally:

```bash
npm run preview
```

## Usage

1. Wait for the owl to arrive, or use **Skip the flight**.
2. Click the envelope body to flip it and read the back address.
3. Click the envelope body again to turn it over.
4. Click the wax seal to break it and reveal the letter.
5. Use **Send the owl again** after the letter is open to replay the delivery.
6. Use the music button in the upper-right corner to enable or disable sound.

The recipient name is configured in `src/App.jsx`:

```js
const RECIPIENT = 'Yazdan Irfan';
```

## Project Structure

```text
src/
  App.jsx                 Delivery state and animation orchestration
  components/
    Art.jsx               Crest, castle, seal, and feather artwork
    Envelope.jsx          Envelope body, address, flap, and seal
    Letter.jsx            Responsive acceptance letter
  lib/
    sound.js              Music and Web Audio effects
    textures.js           Procedural parchment textures
  scene/
    owl.js                Three.js owl model and flight animation
    sky.js                Sky and particle effects
  styles.css              Layout, parchment, 3D, and responsive styling
public/
  assets/                 Letter, crest, and music files
```

## Assets

Place static image and audio assets in `public/assets/`. They are referenced by path from the React components.

The project includes:

- Acceptance letter artwork
- Hogwarts crest artwork
- `vidssave.com Hedwig's Theme 128KBPS.mp3`

Keep asset filenames and component references consistent when replacing or renaming them.

## Browser Notes

The experience uses WebGL, CSS 3D transforms, and Web Audio. Modern desktop and mobile browsers are recommended. Sound begins only after visitor interaction because of browser autoplay restrictions.
