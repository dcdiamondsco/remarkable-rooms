# Remarkable Rooms

Website and "Design My Room" builder for Remarkable Carpentry: bespoke timber garden rooms and joinery by Paul Szulc, Wingrave, Buckinghamshire.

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
- `plan/index.html`: the version-one strategy plan

## Editing

Almost everything you'd want to change is in **`assets/js/config.js`**:

1. **Contact details**: phone, WhatsApp, email, service area, towns on the map, reply time.
2. **Form delivery**: paste a Formspree endpoint into `RC.formEndpoint` so enquiries arrive in Paul's inbox with photos attached. While it's empty, forms open a pre-filled email instead.
3. **Images**: hero slides, gallery items and room-use tiles. The current images are design concepts and are labelled as such on the site. When Paul's own photos are ready, put them in `assets/img/work/`, point `src`/`sm` at them and set `own: true`.
4. **Builder price table**: placeholder figures as `[low, high]` in £ for each size, use, glazing, exterior, flooring and fitted module. The customer sees the sum, rounded to the nearest £500.

The builder's concept drawing is in `assets/js/builder-render.js`; it's drawn from the selected dimensions and options, so it can later be swapped for layered renders or a 3D view without touching the step flow in `assets/js/builder.js`.
