# Devayana

**A path of the pathless.**

The source of [devayana.dev](https://devayana.dev/).

It is a plain static site with no build step and no dependencies. GitHub Pages publishes the `main` branch, so anything merged there goes live in about a minute.

## Run it locally

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## What is here

| File | What it does |
|---|---|
| `index.html` | The whole home page: markup, styles, and the canvas animation |
| `404.html` | The error page, with the glowing yantra |
| `art.webp`, `og.jpg` | The painting, and the image shown when the link is shared |
| `yantra.*`, `favicon.*`, `icon-192.png`, `apple-touch-icon.png` | The Devi yantra and site icons |
| `robots.txt`, `sitemap.xml`, `llms.txt` | Files for search engines and AI crawlers |
| `CNAME` | The custom domain. Deleting it takes devayana.dev offline |

## When the page changes

Update these together, because each repeats the same words:

- the description, Open Graph tags and JSON-LD in `index.html`
- `llms.txt`
- `lastmod` in `sitemap.xml`

Motion respects the visitor's reduced-motion setting and can be paused with the button on the page. Please keep both working.
