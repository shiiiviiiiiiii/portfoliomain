# Shivam Kumar: portfolio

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

## Run it

```bash
git clone https://github.com/shiiiviiiiiiii/portfoliomain.git
cd portfoliomain
python3 -m http.server 4180
```

Then open <http://localhost:4180>.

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

## Credits

The full-screen pages, cursor trail and page transition are inspired by [kenyzachelin.com](https://kenyzachelin.com/en).

Fonts, from Google Fonts: Hanken Grotesk, Newsreader, Reenie Beanie and VT323.

The photos, videos and designs are personal work and show real people, so please don't reuse them.
