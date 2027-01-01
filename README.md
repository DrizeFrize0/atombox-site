# AtomBox website

The one-page site for AtomBox (`play.atombox.fun`). Plain HTML, CSS and JavaScript. No build step.

| File | What it does |
| --- | --- |
| `index.html` | All the text and sections, in page order |
| `style.css` | The look. Colors are at the very top |
| `site.js` | Copy button, lightning, live status, countdown, map, next event, Discord preview, screenshots, leaderboards |
| `img/`, `fonts/` | Pictures and fonts. The Doom, arena and world pictures are renders of the real map |
| `credits.html` | Music credits. Keep it: some songs require it |
| `_headers` | Cache and security rules, read by Cloudflare |
| `wrangler.jsonc`, `.assetsignore` | Tell Cloudflare what to put online |

## Your first change

Open `style.css` on GitHub, press the pencil, and find this line near the top:

```css
--gold:#ffc02e;
```

Change the color code, for example to `#ff4d3d` for red. The buttons and the join section follow it.
Choose "Create a new branch" when you save, then open a pull request and merge it to put it live.

## Look at it on your computer

```
python -m http.server 8000
```

Then open http://localhost:8000.

## Deploy

A Cloudflare Worker named `atombox-site`, connected to this repo under Settings > Builds: branch `main`, empty build command, deploy command `npx wrangler deploy`.
Merging to `main` updates the live site.

## Still to do

- **King of the hill countdown**: fill in `KOTH_HOURS` at the top of `site.js` once it runs at fixed hours.
- **Leaderboards** use sample scores. See the `TODO` in `site.js`.
- **Screenshots**: replace both files in `img/`: `shot-name.webp` (1600x900) and `shot-name-960.webp` (960x540).
