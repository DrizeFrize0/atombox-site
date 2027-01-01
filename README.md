# AtomBox website

The one-page site for AtomBox (`play.atombox.fun`). Plain HTML, CSS and JavaScript. No build step.

| File | What it does |
| --- | --- |
| `index.html` | All the text |
| `style.css` | The look. Colors are at the very top |
| `site.js` | Copy button, countdown, live player count, videos |
| `img/`, `fonts/`, `video/` | Pictures, fonts and the clips. The clips are real footage from the server |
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

## Videos

`video/doom.mp4`, `planet.mp4` and `fight.mp4` are the three slanted clips on computers. `video/phone.mp4` is the one video phones get.
To swap a clip, replace the file with a vertical 720x1280 mp4 of the same name, and its still picture `img/clip-name.webp`.
