# Throughline (prototype)

A cross-media tracking and discovery prototype: books, films, TV, music and podcasts in one place.

**This is a prototype, not a finished product.** It runs entirely in the browser and saves data only in that browser (localStorage). Sample activity, friends, clubs and sync are simulated and labeled as such. There are no real accounts or servers.

Open `index.html` or visit the GitHub Pages site for this repository.

## How the code is laid out

There is no build step: GitHub Pages serves these files exactly as they are.

| Path         | What it holds                                                             |
| ------------ | ------------------------------------------------------------------------- |
| `index.html` | The page shell. Loads the styles and scripts below, in order.             |
| `css/`       | `base.css` (layout and components) and `redesign.css` (the current look). |
| `js/`        | The app, one file per feature. Plain scripts that share one global scope. |
| `covers/`    | Built-in cover art for the demo titles, listed in `covers.json`.          |
| `tests/`     | Playwright smoke test, its text snapshots, and a small local server.      |

Script order matters: `index.html` loads `util.js`, `catalog.js` and `state.js` first and `main.js` last, which starts the app. A new file goes before `events.js`.

## Working on it

Needs Node 22 or newer.

```sh
npm install
npx playwright install chromium   # once
npm run serve                     # http://localhost:8080/
npm test                          # smoke test
npm run lint                      # ESLint
npm run format                    # Prettier
```

The smoke test signs up with sample data, opens every screen and compares what each one shows with the text snapshots in `tests/__snapshots__/`. After an intended change to what the app shows, refresh them with `npx playwright test --update-snapshots` and check the diff.

GitHub Actions runs lint, the format check and the smoke test on every pull request.
