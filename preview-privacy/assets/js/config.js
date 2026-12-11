/* ==========================================================================
   REMARKABLE GARDEN ROOMS - SITE CONFIG
   Everything you are likely to want to change lives in this one file:
   contact details, form delivery, images, and the builder price table.
   ========================================================================== */

window.RC = window.RC || {};

/* --------------------------------------------------------------------------
   1. CONTACT DETAILS
   -------------------------------------------------------------------------- */
RC.contact = {
  owner: "Paul Szulc",
  phoneDisplay: "07833 925686",
  phoneTel: "+447833925686",          // used for the Call button
  whatsapp: "447833925686",           // international format, no + or spaces
  email: "remarkablegardenrooms@gmail.com",
  baseVillage: "Wingrave",
  baseCounty: "Buckinghamshire",
  baseLatLng: [51.866, -0.742],
  serviceRadiusMiles: 20,             // roughly a 30-minute drive
  serviceAreaText:
    "Based in Wingrave, we cover Buckinghamshire, Oxfordshire and Berkshire, including Aylesbury, Winslow, Wendover, Princes Risborough, Thame, Oxford, Kidlington, Witney, Abingdon, Didcot, High Wycombe, Beaconsfield, Amersham, Chesham, Marlow, Maidenhead, Slough and Windsor, plus many more locations.",
  responseText: "Paul replies personally, usually within one working day.",
  hoursText: "Monday to Friday, 8am to 6pm",
  // label: which side of the dot the name sits on the map (left, right or below)
  /* coverage areas shown on the Contact page map (radius in miles) */
  areas: [
    { name: "Wingrave", lat: 51.866, lng: -0.742, r: 10, base: true },
    { name: "Oxford", lat: 51.752, lng: -1.258, r: 9 },
    { name: "Beaconsfield", lat: 51.611, lng: -0.643, r: 10 }
  ],
  towns: [
    { name: "Aylesbury", lat: 51.816, lng: -0.812, label: "right" },
    { name: "Winslow", lat: 51.942, lng: -0.881 },
    { name: "Wendover", lat: 51.763, lng: -0.743, label: "right" },
    { name: "Princes Risborough", lat: 51.724, lng: -0.834, label: "left" },
    { name: "Thame", lat: 51.746, lng: -0.975, label: "left" },
    { name: "Kidlington", lat: 51.823, lng: -1.29 },
    { name: "Witney", lat: 51.784, lng: -1.485, label: "right" },
    { name: "Abingdon", lat: 51.671, lng: -1.282 },
    { name: "Didcot", lat: 51.608, lng: -1.241 },
    { name: "High Wycombe", lat: 51.628, lng: -0.748, label: "left" },
    { name: "Amersham", lat: 51.674, lng: -0.607 },
    { name: "Chesham", lat: 51.705, lng: -0.611, label: "right" },
    { name: "Marlow", lat: 51.571, lng: -0.776, label: "left" },
    { name: "Maidenhead", lat: 51.522, lng: -0.719, label: "left" },
    { name: "Slough", lat: 51.511, lng: -0.595 },
    { name: "Windsor", lat: 51.483, lng: -0.604, label: "below" }
  ]
};

/* Budget bands: used by both the Contact form and the builder's Budget step */
RC.budgets = [
  "£20,000 to £25,000", "£25,000 to £30,000",
  "£30,000 to £40,000", "£40,000 to £50,000", "£50,000 to £60,000", "£60,000 to £80,000",
  "£80,000 to £100,000", "£100,000 and above", "Not sure yet"
];

/* --------------------------------------------------------------------------
   2. FORM DELIVERY
   This is a static site, so enquiries need a form service to reach Paul's inbox.
   Recommended: Formspree (free tier) - create a form, paste its endpoint below,
   e.g. "https://formspree.io/f/abcdwxyz". File uploads need a paid Formspree plan;
   without one, photos are skipped and the customer is asked to send them by
   WhatsApp or email instead.
   While this is empty, forms open a pre-filled email to Paul instead.
   -------------------------------------------------------------------------- */
RC.formEndpoint = "";

/* --------------------------------------------------------------------------
   2b. CONSULTATION BOOKING (Cal.com)
   Paste Paul's Cal.com event link here, e.g. "https://cal.com/remarkablerooms/consultation".
   When set, the Book page shows Paul's live calendar so customers book a slot instantly.
   While empty, the Book page shows a "request a time" form instead.
   -------------------------------------------------------------------------- */
RC.bookingUrl = "https://cal.com/remarkable-garden-rooms/consultation";
RC.consultation = {
  length: "about an hour",
  where: "at your home, so we can see the garden, access and services",
  cost: "free, with no obligation"
};

/* --------------------------------------------------------------------------
   3. IMAGES
   These are design-concept images (not photographs of finished Remarkable
   Garden Rooms projects). Replace them with Paul's own photos as projects complete.
   When Paul's own project photos are ready, drop them into ../assets/img/work/,
   point `src` at them and set `own: true` to remove the label.
   Each image has a full size (`src`) and a small version (`sm`) for grids.
   -------------------------------------------------------------------------- */
const C = (slug) => ({ src: `../assets/img/concepts/${slug}.jpg`, sm: `../assets/img/concepts/${slug}-sm.jpg` });
/* Hero slides also have a tall phone crop (`m`), so phones download ~100 KB per slide, not ~400 KB. */
const H = (slug) => ({ ...C(slug), m: `../assets/img/concepts/${slug}-m.jpg` });

RC.hero = [
  { label: "Garden Room",     ...H("cedar-studio-on-a-stone-terrace"),            own: false },
  { label: "Garden Sauna",    ...H("serene-garden-sauna"),                        own: false },
  { label: "Home Gym",        ...H("forest-green-garden-gym-studio-1"),           own: false },
  { label: "Garden Studio",   ...H("charming-sage-garden-studio-2"),              own: false },
  { label: "Outdoor Kitchen", ...H("refined-cedar-garden-room-outdoor-kitchen-1"), own: false },
  { label: "Barrel Sauna",    ...H("barrel-sauna-garden-retreat"),                own: false },
  { label: "Garden Office",   ...H("sunlit-cedar-garden-office-interior-1"),      own: false },
  { label: "Compact Retreat", ...H("cosy-cedar-garden-retreat-1"),                own: false },
  { label: "Creative Studio", ...H("terracotta-timber-garden-pottery-studio-1"),  own: false },
  { label: "Cedar Sauna",     ...H("sunlit-cedar-garden-sauna"),                  own: false },
  { label: "Guest Room",      ...H("weathered-cedar-guest-garden-pavilion"),      own: false },
  { label: "Compact Studio",  ...H("modern-garden-studio-in-bloom-3"),            own: false },
  { label: "Exterior Finishes", ...H("black-charred-timber-garden-pavilion"),     own: false }
];

/* Gallery: exterior shots only (cats kept for reference) */
RC.gallery = [
  { title: "Cedar studio",      cats: ["Garden Rooms", "Offices"],             ...C("cedar-studio-on-a-stone-terrace") },
  { title: "Garden sauna", cats: ["Garden Rooms"], ...C("serene-garden-sauna") },
  { title: "Pottery studio",            cats: ["Gyms & Studios", "Exterior Finishes"], ...C("terracotta-timber-garden-pottery-studio-1") },
  { title: "Guest pavilion",               cats: ["Garden Rooms", "Exterior Finishes"],   ...C("weathered-cedar-guest-garden-pavilion") },
  { title: "Barrel sauna", cats: ["Garden Rooms"], ...C("barrel-sauna-garden-retreat") },
  { title: "Charred timber pavilion",       cats: ["Exterior Finishes", "Garden Rooms"],   ...C("black-charred-timber-garden-pavilion") },
  { title: "Music studio",                    cats: ["Gyms & Studios", "Exterior Finishes"], ...C("navy-garden-music-studio-2") },
  { title: "Outdoor kitchen",                cats: ["Kitchens", "Bars & Entertaining"],     ...C("refined-cedar-garden-room-outdoor-kitchen-1") },
  { title: "Garden gym",              cats: ["Gyms & Studios", "Exterior Finishes"], ...C("forest-green-garden-gym-studio-1") },
  { title: "Garden studio",      cats: ["Garden Rooms", "Exterior Finishes"],   ...C("cedar-studio-in-a-mature-british-garden") },
  { title: "Wellness studio",   cats: ["Gyms & Studios", "Garden Rooms"],      ...C("cedar-clad-garden-wellness-studio-3") },
  { title: "Garden office",    cats: ["Offices", "Exterior Finishes"],        ...C("pale-grey-blue-pentagonal-garden-office-3") },
  { title: "Cinema room",                    cats: ["Bars & Entertaining", "Exterior Finishes"], ...C("walnut-cedar-garden-cinema-den-2") },
  { title: "Sage-green studio",           cats: ["Exterior Finishes", "Garden Rooms"],   ...C("sage-green-garden-studio-in-bloom-1") },
  { title: "Larch workshop",               cats: ["Exterior Finishes", "Garden Rooms"],   ...C("silvery-larch-workshop-in-a-meadow-garden-2") },
  { title: "Workshop",              cats: ["Exterior Finishes", "Gyms & Studios"], ...C("cobalt-cedar-garden-makers-workshop-1") },
  { title: "Artist's studio",          cats: ["Gyms & Studios", "Garden Rooms"],      ...C("timber-clad-artist-studio-in-woodland-garden-2") },
  { title: "Pottery studio",       cats: ["Exterior Finishes", "Gyms & Studios"], ...C("sunlit-terracotta-pottery-studio-4") },
  { title: "Woodland studio",             cats: ["Garden Rooms", "Exterior Finishes"],   ...C("woodland-garden-artists-studio-3") },
  { title: "Sage garden studio", cats: ["Garden Rooms"], ...C("charming-sage-garden-studio-2") },
  { title: "Compact cedar retreat", cats: ["Garden Rooms"], ...C("cosy-cedar-garden-retreat-1") },
  { title: "Compact garden studio", cats: ["Garden Rooms"], ...C("modern-garden-studio-in-bloom-3") },
  { title: "Sage retreat", cats: ["Garden Rooms"], ...C("cosy-sage-garden-retreat") },
  { title: "Cedar sauna", cats: ["Garden Rooms"], ...C("sunlit-cedar-garden-sauna") },
  { title: "Timber garden studio", cats: ["Garden Rooms"], ...C("warmly-lit-timber-garden-studio") }
];

/* Gallery: interior shots (Interiors tab) */
RC.galleryInteriors = [
  { title: "Home office", ...C("sunlit-cedar-garden-office-interior-1") },
  { title: "Guest bedroom", ...C("serene-cedar-lined-garden-room-bedroom") },
  { title: "Garden bar", ...C("cozy-garden-room-cocktail-nook-2") },
  { title: "Reading room", ...C("sunlit-cedar-garden-reading-room-2") },
  { title: "Family room", ...C("relaxed-family-garden-room-interior-1") },
  { title: "Playroom", ...C("quiet-craft-in-the-cedar-studio-1") },
  { title: "Hobby room", ...C("cosy-garden-room-model-making-bench-1") },
  { title: "Listening room", ...C("warm-walnut-garden-listening-room-2") },
  { title: "Reading nook", ...C("warm-british-garden-room-reading-nook") },
  { title: "Sewing room", ...C("warm-garden-room-sewing-nook-3") }
];

/* Room-use tiles on the home page (link into the builder with that use preselected) */
RC.uses = [
  { name: "Home office",       use: "office",  line: "Quiet, focused, and a short walk from the kitchen.",   ...C("sunlit-cedar-garden-office-interior-1") },
  { name: "Garden gym",        use: "gym",     line: "Train when you like, with the doors open.",           ...C("forest-green-garden-gym-studio-1") },
  { name: "Bar & entertaining", use: "bar",    line: "Somewhere to host that isn't the living room.",       ...C("cozy-garden-room-cocktail-nook-2") },
  { name: "Guest room",        use: "guest",   line: "A proper welcome for family and friends.",            ...C("serene-cedar-lined-garden-room-bedroom") },
  { name: "Cinema & games",    use: "cinema",  line: "Dark, cosy and properly soundproofed.",               ...C("walnut-cedar-garden-cinema-den-2") },
  { name: "Hideaways",         use: null,      line: "Bookcases, desks and storage, made to fit.",          ...C("warm-british-garden-room-reading-nook") }
];

/* --------------------------------------------------------------------------
   4. BUILDER PRICE TABLE  (INTERNAL ONLY - PLACEHOLDER FIGURES, Paul to confirm)
   These are never displayed on the site. When RC.formEndpoint is set, each
   design sent to Paul includes an internal estimate:
     size range + each selected option's range, rounded to the nearest £500.
   Note: anything in this file can be read by a determined visitor viewing the
   page source. For truly private pricing, move it to a server in version two.
   All values in £, as [low, high].
   Paul can edit any number here without touching other code.
   -------------------------------------------------------------------------- */
RC.pricing = {
  rounding: 500,
  base: {          // the room itself, from the size sliders
    fixed: [12000, 15000],      // base, foundations, electrics connection, labour set-up
    perM2: [1600, 2000],        // structure, insulation, roof, lining per m² of floor
    per10cmHeight: [600, 1000]  // each 10cm over 2.5m overall height
  },
  uses: {          // electrics, ventilation or services typical of each use
    office: [0, 0], gym: [800, 1500], bar: [2500, 4500], kitchen: [4500, 8000],
    studio: [1200, 2500], music: [2500, 4500], guest: [2000, 4000],
    workshop: [1200, 2500], playroom: [0, 500], cinema: [3000, 6000], sauna: [3500, 7000], other: [0, 0]
  },
  exterior: {
    cedar: [0, 0], larch: [0, 500], reclaimed: [1500, 3000], charred: [2500, 4000],
    shiplap: [500, 1200], millboard: [3000, 5500]
  },
  frames: { anthracite: [0, 0], black: [0, 0], white: [0, 0], bronze: [400, 800] },
  // Doors and windows from the wall editor. fixed + perM (per metre of width) + perM2 (per m² of glass).
  openings: {
    door:    { fixed: [900, 1500] },
    french:  { fixed: [1700, 2800] },
    sliding: { perM: [1300, 2000] },
    bifold:  { perM: [1500, 2300] },
    window:  { fixed: [200, 350], perM2: [450, 750] },
    panel:   { perM: [900, 1500] },
    strip:   { perM: [450, 750] }
  },
  openingAllowance: [900, 1500],   // one standard door is included in the base price
  flooring: {
    oak: [1800, 3000], engineered: [0, 0], tile: [1500, 2800], rubber: [600, 1200]
  },
  modules: {
    desk: [2200, 3800], bookcase: [2400, 4200], bar: [4500, 8500], kitchenette: [6000, 11000],
    storage: [1800, 3200], wardrobes: [2800, 4800], gymstore: [1200, 2200],
    pottery: [1800, 3200], acoustic: [2500, 5000]
  }
};
