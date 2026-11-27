# brucezhang-624.github.io

Personal website of Jiazhen Zhang: <https://brucezhang-624.github.io>

Plain HTML, CSS and JavaScript with no build step. GitHub Pages serves the files as they are
(`.nojekyll` turns off Jekyll).

## Layout

| Path | What it is |
|---|---|
| `index.html` | The whole site: intro, about, news, publications, experience |
| `assets/css/style.css` | Styles; colors are the custom properties at the top (light and dark) |
| `assets/js/main.js` | Theme toggle, news collapse, publication filters, BibTeX panels |
| `assets/img/` | Avatar, favicon, and `papers/` for publication figures |
| `bib/` | One BibTeX file per publication |
| `projects/`, `about/`, `publications/` | Redirects from old URLs of the previous site |

## Common edits

**Add a news item.** Add an `<li>` at the top of the `<ol class="news">` list in `index.html`.
The newest 6 show by default; change `data-visible` to show more.

**Add a publication.** Copy an `<article class="pub">` block, then:

- set `data-type="journal"` or `"conference"`, and add `data-first` if you are first author;
- put the BibTeX in `bib/<key>.bib` and point the button's `data-bib` at it.

**Add a figure to a publication.** Save it under `assets/img/papers/` (WebP or PNG, up to ~1600 px wide;
it is shown letterboxed in a 4:3 frame and opens full size on click), then use
`<button class="pub-fig" type="button" data-zoom aria-label="Enlarge figure"><img class="pub-thumb" src="assets/img/papers/NAME.webp" alt="Short description"></button>`.
Papers without a figure can use a venue tile: `<div class="pub-thumb" aria-hidden="true"><span>VENUE</span><small>YEAR</small></div>`.

**Add a CV.** Put the PDF at `files/cv.pdf` and uncomment the CV link in the intro.

**After changing CSS or JS,** bump the `?v=` date on the `style.css` and `main.js` links in `index.html`
so returning visitors don't get a cached old copy.

## Preview locally

```
python -m http.server 8000
```

Then open <http://localhost:8000>. Opening `index.html` directly from disk also works, except BibTeX
loading, because browsers block `fetch` on `file://` pages.

## Previous version

The academicpages (Jekyll) version of this site is kept on the `backup/academicpages` branch and the
`academicpages-final` tag.
