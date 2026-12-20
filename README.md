# Shivam Kumar: portfolio

[![CI](https://github.com/shiiiviiiiiiii/portfoliomain/actions/workflows/ci.yml/badge.svg)](https://github.com/shiiiviiiiiiii/portfoliomain/actions/workflows/ci.yml)
[![Security](https://github.com/shiiiviiiiiiii/portfoliomain/actions/workflows/security.yml/badge.svg)](https://github.com/shiiiviiiiiiii/portfoliomain/actions/workflows/security.yml)
[![Live site check](https://github.com/shiiiviiiiiiii/portfoliomain/actions/workflows/smoke.yml/badge.svg)](https://github.com/shiiiviiiiiiii/portfoliomain/actions/workflows/smoke.yml)

My personal portfolio: graphics, films, websites and interfaces, with a lot of photos of my friends. Built by hand in plain HTML, CSS and JavaScript, with no framework and no build step.

**See it live: <https://shiiiviiiiiiii.github.io/portfoliomain/>**

![The home page, with photos hanging from a string above a large name](work/portfolio-home.jpg)

## What's in it

- **Home**: photos hang from a string you can tug, and the letters of my name change colour as you hover over them.
- **Work**: this portfolio, Cloud41, Roomie and Campus Uncovered.
- **Reel**: a retro TV with three of my edits. Change the channel to switch between them.
- **What I do**: my skills, with my graphic design work in a poster frame. Press the poster for the next one.
- **Album**: photos of friends, with notes hidden underneath.
- **About**: work, study and campus life, laid out like the two sides of a cassette.
- **Contact**: how to reach me.

Each page fills the screen, and you move between them from the menu. A trail of pixels follows the cursor, and pixels wipe across the screen when the page changes. The site respects the "reduce motion" setting.

## Architecture

There's no framework and no build step: the files in this repo are the website. They load in this order, and each one uses only what came before it.

```mermaid
flowchart LR
  content["content.js<br/>all the words, links<br/>and file names"] --> main
  scenes["scenes.js<br/>stand-in drawings"] --> main
  trail["trail.js<br/>pixel ink"] --> pages["pages.js<br/>menu, page changes,<br/>cursor trail"]
  pages --> main["main.js<br/>builds and runs<br/>each page"]
  main --> html["index.html<br/>+ style.css"]
  media["photos/ and work/"] --> html
```

- **Content is separate from code.** Updating the site means editing `content.js` and nothing else.
- **Every page is in one HTML file.** Moving between them swaps which section is showing, so the pixel wipe has no loading gap. The address still changes, so links and the back button work.
- **Missing pictures don't break it.** If a file can't be found, a drawing from `scenes.js` takes its place.
- **Animations stop when nothing moves**, so the page doesn't use power while idle.

## CI/CD and security

```mermaid
flowchart LR
  push["Pull request<br/>or push to main"] --> ci["CI<br/>lint, 22 browser tests"]
  push --> sec["Security<br/>CodeQL, Gitleaks, npm audit"]
  push -- "main" --> pages["GitHub Pages"] --> smoke["Live site check"]
```

- **Browser tests** open every page in Chrome at desktop and phone size. They fail on any script error, missing file, blocked content or sideways scrolling.
- **The live site check** waits until GitHub Pages serves the new files, then confirms they match the commit.
- **A content security policy** in `index.html` lets only this site's own scripts run. It also limits fonts to Google Fonts, and video frames to YouTube and Vimeo. To load from anywhere else, add it to the policy.
- **No data is collected.** There are no forms, cookies or analytics.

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

Projects, videos, designs, photos, links and the About page are all in [`content.js`](content.js), with notes on how to edit them. Photos of friends go in `photos/`, and everything else goes in `work/`.

| File | What it does |
| --- | --- |
| `index.html` | The structure of every page |
| `style.css` | All the styling |
| `content.js` | The content |
| `scenes.js` | Drawings, shown when a picture is missing |
| `trail.js` | The pixel trail behind the cursor |
| `pages.js` | Switching pages, and the pixel wipe |
| `main.js` | Everything else you can interact with |
| `tests/`, `package.json` | The checks. The site doesn't use them |

## Credits

Fonts, from Google Fonts: Hanken Grotesk, Newsreader, Reenie Beanie and VT323.

The photos, videos and designs are personal work and show real people, so please don't reuse them.
