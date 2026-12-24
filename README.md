# Shivam Kumar: portfolio

[![CI](https://github.com/shiiiviiiiiiii/portfoliomain/actions/workflows/ci.yml/badge.svg)](https://github.com/shiiiviiiiiiii/portfoliomain/actions/workflows/ci.yml)
[![Security](https://github.com/shiiiviiiiiiii/portfoliomain/actions/workflows/security.yml/badge.svg)](https://github.com/shiiiviiiiiiii/portfoliomain/actions/workflows/security.yml)
[![Live site check](https://github.com/shiiiviiiiiiii/portfoliomain/actions/workflows/smoke.yml/badge.svg)](https://github.com/shiiiviiiiiiii/portfoliomain/actions/workflows/smoke.yml)

My portfolio as a software developer working across development, product and analytics. Built by hand in plain HTML, CSS and JavaScript, with no framework and no build step.

**See it live: <https://shiiiviiiiiiii.github.io/portfoliomain/>**

![The home page shown on a tablet](work/scene-portfolio.jpg)

## Pages

- **Home**: who I am, the local time in Hyderabad, and the menu.
- **About**: profile, stack, experience and how I make decisions.
- **Skills**: development, product and analytics.
- **Work**: Roomie, Cloud41, Product Growth Analytics and this site, then a little work outside of code.
- **Contact**: how to reach me.

Text settles onto the page like ink, the paper has a moving grain, a ring follows the cursor, and pictures drift as you scroll. The site respects the "reduce motion" setting.

## Architecture

There's no framework and no build step: the files in this repo are the website. They load in this order, and each one uses only what came before it.

```mermaid
flowchart LR
  content["content.js<br/>all the words, links<br/>and file names"] --> main
  motion["motion.js<br/>grain, cursor, ink,<br/>scrolling"] --> main["main.js<br/>builds and switches<br/>the pages"]
  main --> html["index.html<br/>+ style.css"]
  media["work/ and fonts/"] --> html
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
- **A content security policy** in `index.html` lets only this site's own scripts run, and limits fonts to this site and Google Fonts. To load from anywhere else, add it to the policy.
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
| `style.css` | All the styling |
| `content.js` | The content |
| `main.js` | Builds the pages and switches between them |
| `motion.js` | Grain, cursor, ink effect, scrolling and drifting pictures |
| `fonts/make-font.mjs` | Draws the heading alphabet and writes `shivam-display.ttf` |
| `tests/`, `package.json` | The checks. The site doesn't use them |

## Credits

The design is closely inspired by [Kaisei Sadatoki's Portfolio-V4](https://kaiseisadatoki-v4.vercel.app/). The code, heading alphabet, pictures and text here are my own.

Other fonts, from Google Fonts: Inter and Tiro Devanagari Hindi.

The videos and designs show real people, so please don't reuse them.
