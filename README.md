# Shivam Kumar: portfolio

[![CI](https://github.com/shiiiviiiiiiii/portfoliomain/actions/workflows/ci.yml/badge.svg)](https://github.com/shiiiviiiiiiii/portfoliomain/actions/workflows/ci.yml)
[![Security](https://github.com/shiiiviiiiiiii/portfoliomain/actions/workflows/security.yml/badge.svg)](https://github.com/shiiiviiiiiiii/portfoliomain/actions/workflows/security.yml)
[![Live site check](https://github.com/shiiiviiiiiiii/portfoliomain/actions/workflows/smoke.yml/badge.svg)](https://github.com/shiiiviiiiiiii/portfoliomain/actions/workflows/smoke.yml)

My portfolio as a software developer who also does UX design and creative editing. Built by hand in plain HTML, CSS and JavaScript, with no framework and no build step.

**See it live: <https://shiiiviiiiiiii.github.io/portfoliomain/>**

![The home page: a reel of photos on blue, a portrait and a very large name](work/this-site.jpg)

## Pages

- **Home**: a reel, a photo that grows as you scroll, a works slider and my skills.
- **About**: photos, profile, toolkit, numbers, experience and how I make decisions.
- **Work**: featured projects on laptops, then everything in a grid you can search and filter. Each project has its own page, such as `#work/roomie`.
- **Contact**: how to reach me.

Everything sits on a twelve-column grid of hairlines in two colours, which swap in dark mode. The home page opens in a room of grid lines while a count runs to 100, and other pages open with the wordmark. Opening a project drops twelve columns, and its title travels into place. The laptops are drawn in 3D with CSS and turn as you scroll. The site respects the "reduce motion" setting.

## Architecture

There's no framework and no build step: the files in this repo are the website. They load in this order, and each one uses only what came before it.

```mermaid
flowchart LR
  content["content.js<br/>all the words, links<br/>and file names"] --> main
  motion["motion.js<br/>opening, dark mode,<br/>laptops, scrolling"] --> main["main.js<br/>builds and switches<br/>the pages"]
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

- **Browser tests** open every page in Chrome at desktop and phone size. They fail on any script error, missing file, blocked content or sideways scrolling.
- **The live site check** waits until GitHub Pages serves the new files, then confirms they match the commit.
- **A content security policy** in `index.html` lets only this site's own scripts run, and limits fonts to Google Fonts. To load from anywhere else, add it to the policy.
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

All the words, links, projects, films and designs are in [`content.js`](content.js). Pictures and videos go in `work/`.

| File | What it does |
| --- | --- |
| `index.html` | The page shell |
| `style.css` | All the styling. The two colours are on the first lines |
| `content.js` | The content |
| `main.js` | Builds the pages and switches between them |
| `motion.js` | The opening, dark mode, laptops, films and scrolling effects |
| `tests/`, `package.json` | The checks. The site doesn't use them |

## Credits

Font, from Google Fonts: Space Grotesk.
The photos, videos and designs show real people, so please don't reuse them.
