# ophi-flowers-garden

An interactive Three.js flower garden with a day and a night version. The
flowers lift off the ground and arrange themselves into a sun or a moon.

## Run

```bash
npm install
npm run dev
```

`npm run build` writes the site to `dist/`.

## Customize

Name, timing, colors and music live in [`src/config.js`](src/config.js).

## Layout

| Path | Contents |
| --- | --- |
| `src/art/` | Name lettering, sun, moon and garden shapes |
| `src/scene/` | Flowers, sky, meadow, butterflies and ambient effects |
| `src/shaders/` | Flower shader |
| `src/textures/` | Flower atlas drawn on canvas |
| `src/controls.js` | Buttons, pointer input and start-up state |
| `src/main.js` | Render loop |
| `public/audio/` | Soundtrack and its credits |

## Music

- Edvard Grieg, *Morning Mood*, Czech National Symphony Orchestra (Musopen),
  public domain.
- Claude Debussy, *Clair de lune*, performed by Laurens Goedhart,
  [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Trimmed,
  volume-normalized and converted to MP3.

See [`public/audio/KREDIT.txt`](public/audio/KREDIT.txt) for sources.
