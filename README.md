# Remarkable Rooms

Website and "Design My Room" builder for Remarkable Garden Rooms: bespoke garden rooms and joinery by Paul Szulc, Wingrave, Buckinghamshire.

A plain static site: HTML, CSS and JavaScript, no build step.

## View locally

```
py -m http.server 8000
```

Run that in this folder, then open http://localhost:8000. On Mac or Linux, use `python3` in place of `py`.

## Pages

- `index.html`: home page with the crossfading hero
- `gallery.html`: filterable gallery with lightbox
- `contact.html`: enquiry form, WhatsApp/call/email, service-area map
- `design.html`: the Design My Room builder
- `privacy.html`: privacy notice (linked from the footer and beside every form)
- `plan/index.html`: the version-one strategy plan

## Editing

Almost everything you'd want to change is in **`assets/js/config.js`**:

1. **Contact details**: phone, WhatsApp, email, service area, towns on the map, reply time.
2. **Form delivery**: paste a Formspree endpoint into `RC.formEndpoint` so enquiries arrive in Paul's inbox with photos attached. While it's empty, forms open a pre-filled email instead.
3. **Images**: hero slides, gallery items and room-use tiles. The current images are design concepts. See **Adding real photos** below.
4. **Builder price table**: placeholder figures as `[low, high]` in £ for each size, use, glazing, exterior, flooring and fitted module. The customer sees the sum, rounded to the nearest £500.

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

- Every page has a meta description and link-preview tags (Open Graph and Twitter), so a link shared on WhatsApp, Facebook or LinkedIn shows a picture, title and summary. The home page also carries business details for Google (name, phone, Wingrave, and the Bucks, Oxfordshire and Berkshire service area).
- These tags point at `https://dcdiamondsco.github.io/remarkable-rooms/`. When the live domain is set up, find and replace that address across the HTML files so previews come from the live site.
- A Google Business Profile has to be created and verified by the business owner at business.google.com. It does more for local searches than anything on the site itself; once it exists, link it from the site and ask happy clients for reviews there.
