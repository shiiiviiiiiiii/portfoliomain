# Shivam Kumar: portfolio

[![CI](https://github.com/shiiiviiiiiiii/portfoliomain/actions/workflows/ci.yml/badge.svg)](https://github.com/shiiiviiiiiiii/portfoliomain/actions/workflows/ci.yml)
[![Security](https://github.com/shiiiviiiiiiii/portfoliomain/actions/workflows/security.yml/badge.svg)](https://github.com/shiiiviiiiiiii/portfoliomain/actions/workflows/security.yml)
[![Live site check](https://github.com/shiiiviiiiiiii/portfoliomain/actions/workflows/smoke.yml/badge.svg)](https://github.com/shiiiviiiiiiii/portfoliomain/actions/workflows/smoke.yml)

My portfolio as a software developer who also does UX design and creative editing. Built by hand in plain HTML, CSS and JavaScript, with no framework and no build step.

**See it live: <https://shiiiviiiiiiii.github.io/portfoliomain/>**

![The home page: projects on a turning reel, with the project's name in huge letters behind it](work/site-1.jpg)

## Pages

- **Home**: a reel of projects that turns as you scroll. The cursor drags the tiles and the big names with it, like liquid, and the tiles hang and sway like cloth. Opening one fills the screen with its pictures, which you can drag around, and "Project info" tells its story. Each project has its own address, such as `#work/roomie`.
- **Approach**: my portrait, made of letters. It falls apart into deep space, and you fly through it as you scroll: each line about me gathers, passes by and scatters.
- **Contacts**: a letter to me with blanks to fill in. Sending it opens your email app.

Text shuffles its own letters before it settles, and highlights close from thin bars, like a barcode. There's a light and a dark version, and sound that stays off until you switch it on. The site respects the "reduce motion" setting, and screen readers get the real text at once.

## Architecture

There's no framework and no build step: the files in this repo are the website. They load in this order, and each one uses only what came before it.

```mermaid
flowchart LR
  content["content.js<br/>all the words, links<br/>and file names"] --> main
  gl["gl.js<br/>the graphics,<br/>in WebGL"] --> main["main.js<br/>builds the pages<br/>and joins it all up"]
  text["text.js<br/>text effects<br/>and sound"] --> main
  main --> html["index.html<br/>+ style.css"]
  media["work/"] --> html
```

- **Content is separate from code.** Updating the site means editing `content.js` and nothing else.
- **Every page is in one HTML file**, so moving between them has no loading gap. The address still changes, so links and the back button work.

## CI/CD and security

```mermaid
flowchart LR
  push["Pull request<br/>or push to main"] --> ci["CI<br/>lint, browser tests"]
  push --> sec["Security<br/>CodeQL, Gitleaks, npm audit"]
  push -- "main" --> pages["GitHub Pages"] --> smoke["Live site check"]
```

- **Browser tests** open every page in Chrome at desktop and phone size. They fail on any script error, missing file, blocked content, blank canvas or sideways scrolling.
- **The live site check** waits until GitHub Pages serves the new files, then confirms they match the commit.
- **A content security policy** in `index.html` lets only this site's own scripts run, and limits fonts to Google Fonts. To load from anywhere else, add it to the policy.
- **No data is collected.** There are no cookies or analytics, and the letter goes through the visitor's own email app.

GitHub Pages deploys on its own, so a failed check doesn't stop a deploy. Merge only when the checks are green.

## Run it

```bash
git clone https://github.com/shiiiviiiiiiii/portfoliomain.git
cd portfoliomain
python3 -m http.server 4180
```

Then open <http://localhost:4180>.

To run the checks, you need Node 24 and Google Chrome:

```bash
npm ci
npm run ci
```

## Change it

All the words, links, projects, films and designs are in [`content.js`](content.js). Pictures and videos go in `work/`.

| File | What it does |
| --- | --- |
| `index.html` | The page shell |
| `style.css` | All the styling. The colours are on the first lines |
| `content.js` | The content |
| `main.js` | Builds the pages and switches between them |
| `gl.js` | The reel, the gallery, the specks and the tunnel of letters |
| `text.js` | The shuffling letters, the highlights and the sounds |
| `tests/`, `package.json` | The checks. The site doesn't use them |

## Credits

Fonts, from Google Fonts: IBM Plex Mono and Arimo.
The photos, videos and designs show real people, so please don't reuse them.
