# Remarkable Rooms

Website and "Design My Room" builder for Remarkable Garden Rooms: bespoke garden rooms and joinery by Paul Szulc, Wingrave, Buckinghamshire.

A plain static site: HTML, CSS and JavaScript, no build step.

## View locally

```
py -m http.server 8000
```

Run that in this folder, then open http://localhost:8000. On Mac or Linux, use `python3` in place of `py`.

## Pages

Each page is an `index.html` in its own folder, so addresses are clean (`/saunas/`, not `/saunas.html`).

- `index.html`: home page
- `garden-rooms/`, `saunas/`, `carpentry/`: services
- `gallery/`: gallery with lightbox
- `design/`: the Design My Room builder
- `book/`, `contact/`: booking calendar and enquiry form
- `about/`, `questions/`, `guides/`, `areas/`: who we are, short answers, guide articles and local pages
- `privacy/`: privacy notice (linked from the footer and beside every form)
- `404.html`: page not found; also forwards the old `.html` addresses
- `plan/index.html`: the version-one strategy plan (kept out of search)

## After any change: run the build

```
py tools/build.py
```

It stamps the menu, footer, share tags, structured data and image sizes into every page, and rewrites `sitemap.xml`, `robots.txt`, `llms.txt` and `_redirects`. It needs only Python. It warns about broken links, missing images, long titles and long dashes. Edit pages freely, except between `<!-- build:... -->` comments.

- **Going live:** in `tools/site_settings.py`, set `DOMAIN` to the live address and `LIVE = True`, then run the build. Until then every page tells search engines to stay away.
- **New page:** copy a similar folder, change the text, add a line to `PAGES` in `tools/site_settings.py`, run the build.
- **Questions:** any `<details>` question on a page is added to its structured data automatically.
- **Social profiles:** add the links to `PROFILES` in `tools/site_settings.py` once they exist.
- **Notes for Paul:** search the pages for `PAUL:` to find facts to confirm.

## Editing

Contact details, images and builder options are in **`assets/js/config.js`**:

1. **Contact details**: phone, WhatsApp, email, service area, towns on the map, reply time.
2. **Form delivery**: paste a Formspree endpoint into `RC.formEndpoint` so enquiries arrive in Paul's inbox with photos attached. While it's empty, forms open a pre-filled email instead.
3. **Images**: hero slides, gallery items and room-use tiles. Run the build after changing contact details or images. The current images are design concepts. See **Adding real photos** below.
4. **Builder price table**: placeholder figures as `[low, high]` in £ for each size, use, glazing, exterior, flooring and fitted module. Clients never see these figures.

The builder's concept drawing is in `assets/js/builder-render.js`; it's drawn from the selected dimensions and options, so it can later be swapped for layered renders or a 3D view without touching the step flow in `assets/js/builder.js`.

## Adding real photos

There are no photos of finished Remarkable Garden Rooms projects yet, so the site uses design concepts. When Paul has his own:

1. Make the web versions. Install Pillow once (`py -m pip install pillow`), then run:
   ```
   py tools/make-images.py "C:\path\to\Garden office Thame.jpg"
   ```
   This writes three files into `assets/img/work/`: `garden-office-thame.jpg` (full size), `-sm.jpg` (small, for grids and phones) and `-m.jpg` (a tall crop for the home hero on phones). Add `--share` to also make `assets/img/share.jpg`, the picture shown when someone shares a link to the site.
2. In `assets/js/config.js`, add a line to `RC.gallery` (or `RC.hero`, or a room tile in `RC.uses`) pointing at the new files, for example:
   ```
   { title: "Garden office, Thame", cats: ["Offices"], src: "assets/img/work/garden-office-thame.jpg", sm: "assets/img/work/garden-office-thame-sm.jpg", m: "assets/img/work/garden-office-thame-m.jpg", own: true },
   ```
   Hero slides use `m` on phones; if it's missing they fall back to the full image.
3. Once there are a few real photos, remove the concept entries they replace, and take the "design concepts" wording off the gallery header.

Only add photos of work Paul has actually built, and check with the client before showing their home.

## Search and link previews

Titles and descriptions are in each page's own `<head>`; everything else comes from the build. `robots.txt` only works at the top of a domain, so it has no effect on the github.io address.
