"""Settings for tools/build.py. This is the file to edit when something about the site changes."""

# --------------------------------------------------------------------------
# THE ADDRESS AND THE LAUNCH SWITCH
# While LIVE is False the site is a private preview: pages use the PREVIEW address
# and ask search engines to stay away, so it can't compete with the one-page site.
# To launch: change LIVE to True and run  py tools/build.py
# Every canonical, share tag, sitemap entry and piece of structured data then uses DOMAIN.
# No slash at the end of either address.
# --------------------------------------------------------------------------
LIVE = False
DOMAIN = "https://remarkablegardenrooms.co.uk"
PREVIEW = "https://dcdiamondsco.github.io/remarkable-rooms"

# Bump this when a CSS or JS file changes, so browsers fetch the new one.
VERSION = "202612271100"

NAME = "Remarkable Garden Rooms"

# Links to profiles that really exist (Google Business Profile, Instagram, Houzz...).
# Add each one here once it is live, e.g. "https://www.instagram.com/yourname/".
PROFILES = []

# The three coverage circles on David's map: name, latitude, longitude, radius in miles.
CIRCLES = [
    ("Wingrave", 51.866, -0.742, 10),
    ("Oxford", 51.752, -1.258, 9),
    ("Beaconsfield", 51.611, -0.643, 10),
]

TOWNS = [
    "Aylesbury", "Wingrave", "Winslow", "Wendover", "Princes Risborough", "Thame", "Oxford", "Kidlington",
    "Witney", "Abingdon", "Didcot", "High Wycombe", "Beaconsfield", "Amersham", "Chesham", "Marlow",
    "Maidenhead", "Slough", "Windsor",
]

SHARE = ("share.jpg", "A cedar-clad garden room on a stone terrace")
SHARE_SAUNAS = ("share-saunas.jpg", "A cedar garden sauna with a glazed door")
SHARE_CARPENTRY = ("share-carpentry.jpg", "A reading room with fitted oak shelving")

# One entry per page: folder -> settings. Titles and descriptions live in each page's own <head>.
#   crumb    short name for breadcrumbs        nav      which menu item is highlighted
#   service  marks the page as a service       towns    towns an area page is about
#   article  date first published (guides)     hidden   leave out of the sitemap
PAGES = {
    "": dict(crumb="Home", nav=""),
    "garden-rooms": dict(crumb="Garden rooms", nav="garden-rooms", service="Bespoke garden rooms"),
    "saunas": dict(crumb="Garden saunas", nav="saunas", service="Bespoke garden saunas", share=SHARE_SAUNAS),
    "carpentry": dict(crumb="Bespoke carpentry", nav="carpentry", share=SHARE_CARPENTRY,
                      service=["Bespoke carpentry and fitted joinery", "Millboard decking and cladding installation"]),
    "gallery": dict(crumb="Gallery", nav="gallery", kind="CollectionPage"),
    "design": dict(crumb="Design my room", nav="design"),
    "book": dict(crumb="Book a consultation", nav="book"),
    "contact": dict(crumb="Contact", nav="contact", kind="ContactPage"),
    "about": dict(crumb="About us", nav="", kind="AboutPage"),
    "questions": dict(crumb="Questions and answers", nav=""),
    "privacy": dict(crumb="Privacy", nav=""),
    "areas": dict(crumb="Areas we cover", nav="", kind="CollectionPage"),
    "areas/aylesbury": dict(crumb="Aylesbury and the Vale", nav="", service="Garden rooms in Aylesbury and the Vale",
                            towns=["Aylesbury", "Wingrave", "Winslow"]),
    "areas/chilterns": dict(crumb="The Chilterns", nav="", service="Garden rooms in the Chilterns",
                            towns=["Amersham", "Chesham", "Wendover", "Princes Risborough", "High Wycombe"]),
    "areas/beaconsfield-marlow": dict(crumb="Beaconsfield and Marlow", nav="", service="Garden rooms in Beaconsfield and Marlow",
                                      towns=["Beaconsfield", "Marlow"]),
    "areas/oxford": dict(crumb="Oxford, Kidlington and Witney", nav="", service="Garden rooms in Oxford, Kidlington and Witney",
                         towns=["Oxford", "Kidlington", "Witney"]),
    "areas/thame-abingdon-didcot": dict(crumb="Thame, Abingdon and Didcot", nav="",
                                        service="Garden rooms in Thame, Abingdon and Didcot",
                                        towns=["Thame", "Abingdon", "Didcot"]),
    "areas/windsor-maidenhead": dict(crumb="Windsor, Maidenhead and Slough", nav="",
                                     service="Garden rooms in Windsor, Maidenhead and Slough",
                                     towns=["Windsor", "Maidenhead", "Slough"]),
    "guides": dict(crumb="Guides", nav="", kind="CollectionPage"),
    "guides/planning-permission": dict(crumb="Planning permission", nav="", article="2026-12-27"),
    "guides/building-regulations": dict(crumb="Building regulations", nav="", article="2026-12-27"),
    "guides/how-long-does-it-take": dict(crumb="How long it takes", nav="", article="2026-12-27"),
    "guides/shou-sugi-ban": dict(crumb="Shou sugi ban", nav="", article="2026-12-27"),
    "guides/cladding-compared": dict(crumb="Cladding compared", nav="", article="2026-12-27"),
    "guides/base-ground-and-access": dict(crumb="Base, ground and access", nav="", article="2026-12-27"),
    "guides/garden-sauna": dict(crumb="Planning a garden sauna", nav="", article="2026-12-27", share=SHARE_SAUNAS),
}

# Old addresses, sent on to the new ones by Netlify (_redirects) and by 404.html elsewhere.
OLD_PAGES = ["garden-rooms", "saunas", "carpentry", "gallery", "design", "book", "contact", "privacy"]

# AI services we welcome. The first group answers people's questions; the second trains models.
AI_CRAWLERS = [
    "OAI-SearchBot", "ChatGPT-User", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User",
    "GPTBot", "ClaudeBot", "Google-Extended", "Applebot-Extended", "CCBot",
]
