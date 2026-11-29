/* ==========================================================================
   REMARKABLE CARPENTRY - SITE CONFIG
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
  email: "remarkablerooms@outlook.com",
  baseVillage: "Wingrave",
  baseCounty: "Buckinghamshire",
  baseLatLng: [51.866, -0.742],
  serviceRadiusMiles: 20,             // roughly a 30-minute drive
  serviceAreaText:
    "Based in Wingrave, we cover Buckinghamshire, Oxfordshire and east Berkshire, including Aylesbury, Winslow, Wendover, Princes Risborough, Thame, Oxford, Kidlington, Witney, Abingdon, Didcot, High Wycombe, Beaconsfield, Amersham, Chesham, Marlow, Maidenhead, Slough and Windsor.",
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
  "Under £15,000", "£15,000 to £20,000", "£20,000 to £25,000", "£25,000 to £30,000",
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
   Paste Paul's Cal.com event link here, e.g. "https://cal.com/remarkable-carpentry/consultation".
   When set, the Book page shows Paul's live calendar so customers book a slot instantly.
   While empty, the Book page shows a "request a time" form instead.
   -------------------------------------------------------------------------- */
RC.bookingUrl = "https://cal.com/remarkablerooms/consultation";
RC.consultation = {
  length: "about an hour",
  where: "at your home, so Paul can see the garden, access and services",
  cost: "free, with no obligation"
};

/* --------------------------------------------------------------------------
   3. IMAGES
   These are design-concept images (not photographs of finished Remarkable
   Carpentry projects). Replace them with Paul's own photos as projects complete.
   When Paul's own project photos are ready, drop them into assets/img/work/,
   point `src` at them and set `own: true` to remove the label.
   Each image has a full size (`src`) and a small version (`sm`) for grids.
   -------------------------------------------------------------------------- */
const C = (slug) => ({ src: `assets/img/concepts/${slug}.jpg`, sm: `assets/img/concepts/${slug}-sm.jpg` });

RC.hero = [
  { label: "Garden Room",     ...C("cedar-studio-on-a-stone-terrace"),            own: false },
  { label: "Garden Bar",      ...C("dark-green-garden-bar-with-oak-counter-3"),   own: false },
  { label: "Home Gym",        ...C("forest-green-garden-gym-studio-1"),           own: false },
  { label: "Outdoor Kitchen", ...C("refined-cedar-garden-room-outdoor-kitchen-1"), own: false },
  { label: "Garden Office",   ...C("sunlit-cedar-garden-office-interior-1"),      own: false },
  { label: "Creative Studio", ...C("terracotta-timber-garden-pottery-studio-1"),  own: false },
  { label: "Guest Room",      ...C("weathered-cedar-guest-garden-pavilion"),      own: false },
  { label: "Bespoke Joinery", ...C("cedar-grain-oak-shelves-warm-light-3"),       own: false },
  { label: "Exterior Finishes", ...C("black-charred-timber-garden-pavilion"),     own: false }
];

/* cats: one or more of the gallery filters */
RC.galleryFilters = ["Garden Rooms", "Offices", "Gyms & Studios", "Bars & Entertaining", "Kitchens", "Joinery & Details", "Exterior Finishes"];
RC.gallery = [
  { title: "Cedar studio on a stone terrace",      cats: ["Garden Rooms", "Offices"],             ...C("cedar-studio-on-a-stone-terrace") },
  { title: "Warm walnut bar at dusk",              cats: ["Bars & Entertaining", "Joinery & Details"], ...C("warm-walnut-bar-at-dusk") },
  { title: "Forest-green garden gym",              cats: ["Gyms & Studios", "Exterior Finishes"], ...C("forest-green-garden-gym-studio-1") },
  { title: "Sunlit cedar office",                  cats: ["Offices", "Joinery & Details"],        ...C("sunlit-cedar-garden-office-interior-1") },
  { title: "Guest pavilion at dusk",               cats: ["Garden Rooms", "Exterior Finishes"],   ...C("weathered-cedar-guest-garden-pavilion") },
  { title: "Cedar-lined guest bedroom",            cats: ["Garden Rooms", "Joinery & Details"],   ...C("serene-cedar-lined-garden-room-bedroom") },
  { title: "Charred timber garden pavilion",       cats: ["Exterior Finishes", "Garden Rooms"],   ...C("black-charred-timber-garden-pavilion") },
  { title: "Garden cocktail nook",                 cats: ["Bars & Entertaining"],                 ...C("cozy-garden-room-cocktail-nook-2") },
  { title: "Deep-green kitchenette",               cats: ["Kitchens", "Joinery & Details"],       ...C("deep-green-garden-room-kitchenette-3") },
  { title: "Navy music studio",                    cats: ["Gyms & Studios", "Exterior Finishes"], ...C("navy-garden-music-studio-2") },
  { title: "Cedar outdoor kitchen",                cats: ["Kitchens", "Bars & Entertaining"],     ...C("refined-cedar-garden-room-outdoor-kitchen-1") },
  { title: "Reading room with fitted shelving",    cats: ["Joinery & Details", "Garden Rooms"],   ...C("sunlit-cedar-garden-reading-room-2") },
  { title: "Terracotta pottery studio",            cats: ["Gyms & Studios", "Exterior Finishes"], ...C("terracotta-timber-garden-pottery-studio-1") },
  { title: "Pale oak desk detail",                 cats: ["Offices", "Joinery & Details"],        ...C("pale-oak-desk-detail-by-cedar-window-5") },
  { title: "Cedar studio in a mature garden",      cats: ["Garden Rooms", "Exterior Finishes"],   ...C("cedar-studio-in-a-mature-british-garden") },
  { title: "Dark-green bar with oak counter",      cats: ["Bars & Entertaining", "Joinery & Details"], ...C("dark-green-garden-bar-with-oak-counter-3") },
  { title: "Wellness studio with folding doors",   cats: ["Gyms & Studios", "Garden Rooms"],      ...C("cedar-clad-garden-wellness-studio-3") },
  { title: "Pale oak breakfast bar",               cats: ["Kitchens", "Joinery & Details"],       ...C("pale-oak-breakfast-bar-in-morning-light-2") },
  { title: "Pottery wheel by the window",          cats: ["Gyms & Studios"],                      ...C("quiet-craft-in-the-cedar-studio") },
  { title: "Garden office with corner glazing",    cats: ["Offices", "Exterior Finishes"],        ...C("pale-grey-blue-pentagonal-garden-office-3") },
  { title: "Family garden room",                   cats: ["Garden Rooms", "Bars & Entertaining"], ...C("relaxed-family-garden-room-interior-1") },
  { title: "Walnut turntable nook",                cats: ["Joinery & Details"],                   ...C("walnut-turntable-nook-in-evening-light-4") },
  { title: "Garden cinema den",                    cats: ["Bars & Entertaining", "Exterior Finishes"], ...C("walnut-cedar-garden-cinema-den-2") },
  { title: "Playroom with window seat storage",    cats: ["Garden Rooms", "Joinery & Details"],   ...C("quiet-craft-in-the-cedar-studio-1") },
  { title: "Sage-green studio in bloom",           cats: ["Exterior Finishes", "Garden Rooms"],   ...C("sage-green-garden-studio-in-bloom-1") },
  { title: "Model-maker's bench",                  cats: ["Gyms & Studios", "Joinery & Details"], ...C("cosy-garden-room-model-making-bench-1") },
  { title: "Silvery larch workshop",               cats: ["Exterior Finishes", "Garden Rooms"],   ...C("silvery-larch-workshop-in-a-meadow-garden-2") },
  { title: "Walnut listening room",                cats: ["Gyms & Studios", "Joinery & Details"], ...C("warm-walnut-garden-listening-room-2") },
  { title: "Cobalt maker's workshop",              cats: ["Exterior Finishes", "Gyms & Studios"], ...C("cobalt-cedar-garden-makers-workshop-1") },
  { title: "Artist's studio in woodland",          cats: ["Gyms & Studios", "Garden Rooms"],      ...C("timber-clad-artist-studio-in-woodland-garden-2") },
  { title: "Cedar grain and oak shelves",          cats: ["Joinery & Details"],                   ...C("cedar-grain-oak-shelves-warm-light-3") },
  { title: "Reading nook with fitted bookcases",   cats: ["Joinery & Details", "Garden Rooms"],   ...C("warm-british-garden-room-reading-nook") },
  { title: "Sunlit clay-red pottery studio",       cats: ["Exterior Finishes", "Gyms & Studios"], ...C("sunlit-terracotta-pottery-studio-4") },
  { title: "Sewing nook",                          cats: ["Gyms & Studios", "Joinery & Details"], ...C("warm-garden-room-sewing-nook-3") },
  { title: "Woodland artist's studio",             cats: ["Garden Rooms", "Exterior Finishes"],   ...C("woodland-garden-artists-studio-3") }
];

/* Room-use tiles on the home page (link into the builder with that use preselected) */
RC.uses = [
  { name: "Home office",       use: "office",  line: "Quiet, focused, and a short walk from the kitchen.",   ...C("sunlit-cedar-garden-office-interior-1") },
  { name: "Garden gym",        use: "gym",     line: "Train when you like, with the doors open.",           ...C("forest-green-garden-gym-studio-1") },
  { name: "Bar & entertaining", use: "bar",    line: "Somewhere to host that isn't the living room.",       ...C("cozy-garden-room-cocktail-nook-2") },
  { name: "Kitchen",           use: "kitchen", line: "Cook and gather with the garden at your side.",       ...C("deep-green-garden-room-kitchenette-3") },
  { name: "Creative studio",   use: "studio",  line: "Pottery, painting or making, with room for mess.",    ...C("quiet-craft-in-the-cedar-studio") },
  { name: "Guest room",        use: "guest",   line: "A proper welcome for family and friends.",            ...C("serene-cedar-lined-garden-room-bedroom") },
  { name: "Cinema & games",    use: "cinema",  line: "Dark, cosy and properly soundproofed.",               ...C("walnut-cedar-garden-cinema-den-2") },
  { name: "Bespoke joinery",   use: null,      line: "Bookcases, desks and storage, made to fit.",          ...C("warm-british-garden-room-reading-nook") }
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
  sizes: {
    compact:  [24000, 30000],
    classic:  [32000, 40000],
    generous: [42000, 52000],
    large:    [54000, 68000]
  },
  uses: {          // electrics, ventilation or services typical of each use
    office: [0, 0], gym: [800, 1500], bar: [2500, 4500], kitchen: [4500, 8000],
    studio: [1200, 2500], music: [2500, 4500], guest: [2000, 4000],
    workshop: [1200, 2500], playroom: [0, 500], cinema: [3000, 6000], other: [0, 0]
  },
  glazing: {
    double: [0, 0], sliding: [2000, 3500], picture: [1200, 2200]
  },
  exterior: {
    cedar: [0, 0], reclaimed: [1500, 3000], charred: [2500, 4000], painted: [500, 1200]
  },
  flooring: {
    oak: [1800, 3000], engineered: [0, 0], tile: [1500, 2800], rubber: [600, 1200]
  },
  modules: {
    desk: [2200, 3800], bookcase: [2400, 4200], bar: [4500, 8500], kitchenette: [6000, 11000],
    storage: [1800, 3200], wardrobes: [2800, 4800], gymstore: [1200, 2200],
    pottery: [1800, 3200], acoustic: [2500, 5000]
  }
};
