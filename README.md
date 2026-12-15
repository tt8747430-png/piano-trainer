# Piano Trainer

Learn to play songs at the piano: lessons and courses, the chords and scales each song needs, and a player that plays
along, loops, or waits for your keys. Installable, works offline, in English and Russian.

## Run it

Needs Node 24 (`nvm use`).

```bash
npm install
npm run dev                        # http://localhost:5173
npm run test                       # all tests
npm run build && npm run preview   # the production build, with the service worker
```

## Source material

The owner's books, scores, reference screens and research, with the agents' skills, `DESIGN.md`, `PRODUCT.md`,
`RULES.md`, the design canvas and the prompts, are a private repository of their own, read by the agents and the choir
scores' test, never by the app. Clone it into the checkout:

```bash
git clone https://github.com/tt8747430-png/piano-data piano-data
```
