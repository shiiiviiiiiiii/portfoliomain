# Shivam Kumar: portfolio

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

## Run it

```bash
git clone https://github.com/shiiiviiiiiiii/portfoliomain.git
cd portfoliomain
python3 -m http.server 4180
```

Then open <http://localhost:4180>.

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

## Credits

The design is closely inspired by [Kaisei Sadatoki's Portfolio-V4](https://kaiseisadatoki-v4.vercel.app/). The code, heading alphabet, pictures and text here are my own.

Other fonts, from Google Fonts: Inter and Tiro Devanagari Hindi.

The videos and designs show real people, so please don't reuse them.
