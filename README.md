# Devayana

**A path of the pathless.**

The source of [devayana.dev](https://devayana.dev/).

It is a static site with no build step. GitHub Pages publishes the `main` branch, so anything merged there goes live in about a minute.

## Run it locally

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## What is here

| Path | What it does |
|---|---|
| `index.html` | The home page: the living painting, the countdown and the midnight reveal |
| `ascii-anything/` | The ASCII Anything pages, plus the scripts, fonts and pictures the home page shares |
| `404.html` | The error page, with the glowing yantra |
| `test/` | The published test copy. It is generated, so do not edit it by hand |
| `tools/preview.py` | Builds the test copy, where midnight comes 15 seconds after opening |
| `tools/check.py` | Walks through the countdown, midnight and the gift at computer and phone sizes |
| `robots.txt`, `sitemap.xml`, `llms.txt` | Files for search engines and AI crawlers |
| `CNAME` | The custom domain. Deleting it takes devayana.dev offline |

## Test before going live

Push to the `test` branch. The pages are checked first, then a copy is published at <https://devayana.dev/test/>. The real pages are not touched.

## When the page changes

Update these together, because each repeats the same words:

- the description, Open Graph tags and JSON-LD in `index.html`
- `llms.txt`
- `lastmod` in `sitemap.xml`
