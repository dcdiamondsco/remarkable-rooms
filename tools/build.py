"""Stamps the shared parts of every page: head tags, structured data, menu, footer, sitemap.

    py tools/build.py           update every page
    py tools/build.py --check   change nothing; fail if a page is out of date or a link is broken

You still edit the pages themselves by hand. This only rewrites what sits between
<!-- build:NAME --> and <!-- /build:NAME --> comments, so never edit inside those.
Needs nothing but Python. Contact details, home tiles and gallery come from assets/js/config.js,
so the phone number and email are the same everywhere.
"""
import html
import json
import os
import re
import struct
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from site_settings import (AI_CRAWLERS, CIRCLES, DOMAIN, LIVE, NAME, OLD_PAGES, PAGES, PREVIEW, PROFILES, SHARE, TOWNS, VERSION)

if not LIVE:
    DOMAIN = PREVIEW
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = re.sub(r"^https?://[^/]+", "", DOMAIN) + "/"      # "/" on a domain of its own
CHECK = "--check" in sys.argv
problems, changed = [], []


def read(path):
    with open(os.path.join(ROOT, path), encoding="utf-8") as f:
        return f.read()


def write(path, text):
    full = os.path.join(ROOT, path)
    if os.path.exists(full) and read(path) == text:
        return
    changed.append(path)
    if not CHECK:
        with open(full, "w", encoding="utf-8", newline="\n") as f:
            f.write(text)


# ---------- facts from config.js ----------
CONFIG = read("assets/js/config.js")


def conf(key):
    return re.search(key + r':\s*"([^"]*)"', CONFIG).group(1)


OWNER, PHONE, TEL, EMAIL = conf("owner"), conf("phoneDisplay"), conf("phoneTel"), conf("email")
WHATSAPP, VILLAGE, COUNTY = conf("whatsapp"), conf("baseVillage"), conf("baseCounty")
AREA_TEXT, RESPONSE = conf("serviceAreaText"), conf("responseText")


def entries(name):
    """The rows of one image list in config.js, such as RC.gallery."""
    block = re.search(r"RC\." + name + r" = \[(.*?)\n\];", CONFIG, re.S).group(1)
    rows = []
    for line in block.splitlines():
        if not line.strip().startswith("{"):
            continue
        row = dict(re.findall(r'(\w+):\s*"([^"]*)"', line))
        slug = re.search(r'\.\.\.[CH]\("([^"]+)"\)', line)
        if slug:
            p = "assets/img/concepts/" + slug.group(1)
            row.update(src=p + ".jpg", sm=p + "-sm.jpg", m=p + "-m.jpg")
        row["own"] = "own: true" in line
        rows.append(row)
    return rows


# ---------- images ----------
def image_size(path):
    with open(path, "rb") as f:
        head = f.read(26)
        if head[:8] == b"\x89PNG\r\n\x1a\n":
            return struct.unpack(">II", head[16:24])
        f.seek(2)
        while True:
            marker, length = struct.unpack(">2sH", f.read(4))
            if 0xC0 <= marker[1] <= 0xCF and marker[1] not in (0xC4, 0xC8, 0xCC):
                h, w = struct.unpack(">xHH", f.read(5))
                return w, h
            f.seek(length - 2, 1)


def stamp_sizes(text, folder):
    """Gives every local <img> its width and height, so the page doesn't jump as images load."""
    def one(m):
        tag = m.group(0)
        src = re.search(r'\ssrc="([^"]+)"', tag)
        if not src or src.group(1).startswith(("http", "data:")):
            return tag
        rel = src.group(1)
        path = os.path.join(ROOT, rel[len(BASE):]) if rel.startswith("/") else os.path.join(ROOT, folder, rel)
        if not os.path.exists(path):
            problems.append(f"{folder or 'home'}: missing image {rel}")
            return tag
        w, h = image_size(path)
        tag = re.sub(r'\s(width|height)="\d+"', "", tag)
        return tag.replace("<img", f'<img width="{w}" height="{h}"', 1)
    return re.sub(r"<img\b[^>]*>", one, text)


# ---------- shared markup ----------
NAV = [("garden-rooms", "Garden rooms"), ("saunas", "Saunas"), ("carpentry", "Carpentry"), ("gallery", "Gallery"),
       ("book", 'Book<span class="nav-long"> a consultation</span>'), ("contact", "Contact")]


def link(root, page):
    return root + (page + "/" if page else "") or "./"


def brand(root, label=""):
    return (f'<a class="brand" href="{link(root, "")}"{label}><img class="brand-mark" src="{root}assets/img/mark-white.png" alt="">'
            f'<span class="brand-word"><strong>REMARKABLE GARDEN ROOMS</strong><span>Creating beautiful spaces</span></span></a>')


def header(root, nav):
    items = "\n".join(
        f'        <a href="{link(root, k)}"' + (' aria-current="page"' if k == nav else "") + f">{t}</a>" for k, t in NAV)
    return f'''<a class="skip" href="#main">Skip to the content</a>
  <header class="site-header">
    <div class="wrap bar">
      {brand(root, f' aria-label="{NAME} home"')}
      <button class="menu-toggle" aria-label="Menu" aria-expanded="false"><span></span><span></span></button>
      <nav class="nav" aria-label="Main">
{items}
        <a class="btn btn-primary" href="{link(root, "design")}">Design my room</a>
      </nav>
    </div>
  </header>'''


def footer(root):
    def links(keys):
        return "".join(f'<a href="{link(root, k)}">{PAGES[k]["crumb"]}</a>' for k in keys)
    areas = [k for k in PAGES if k.startswith("areas/")]
    return f'''<footer class="site-footer">
    <img class="range-art" src="{root}assets/img/range-white.png" alt="" aria-hidden="true" loading="lazy">
    <div class="wrap">
      <div class="foot-grid">
        <div>
          {brand(root)}
          <p>Bespoke garden rooms, garden saunas and fitted joinery, designed and built by {OWNER}, {VILLAGE}, {COUNTY}.</p>
          <a href="tel:{TEL}">{PHONE}</a>
          <a href="https://wa.me/{WHATSAPP}" target="_blank" rel="noopener">WhatsApp</a>
          <a href="mailto:{EMAIL}">{EMAIL}</a>
        </div>
        <div>
          <p class="foot-h">Explore</p>
          {links(["garden-rooms", "saunas", "carpentry", "gallery", "design"])}
        </div>
        <div>
          <p class="foot-h">Good to know</p>
          {links(["about", "guides", "questions", "book", "contact"])}
        </div>
        <div>
          <p class="foot-h">Where we work</p>
          {links(areas)}<a href="{link(root, "areas")}">All areas</a>
        </div>
      </div>
      <div class="foot-base">
        <span>© <span data-year>2026</span> {NAME}</span>
        <a href="{link(root, "privacy")}">Privacy</a>
      </div>
    </div>
  </footer>'''


def crumbs(root, page):
    trail = [""] + ["/".join(page.split("/")[:i + 1]) for i in range(page.count("/") + 1)]
    out = [f'<a href="{link(root, p)}">{PAGES[p]["crumb"]}</a>' for p in trail[:-1]]
    out.append(f'<span aria-current="page">{PAGES[page]["crumb"]}</span>')
    return '<nav class="crumbs" aria-label="Breadcrumb">' + " <i>/</i> ".join(out) + "</nav>"


# ---------- structured data ----------
def url(page=""):
    return f"{DOMAIN}/{page + '/' if page else ''}"


def business(full):
    data = {
        "@type": "HomeAndConstructionBusiness", "@id": url() + "#business", "name": NAME, "url": url(),
        "telephone": TEL, "email": EMAIL, "image": url() + "assets/img/share.jpg",
        "address": {"@type": "PostalAddress", "addressLocality": VILLAGE, "addressRegion": COUNTY, "addressCountry": "GB"},
    }
    if full:
        data.update({
            "slogan": "Creating beautiful spaces",
            "description": f"Bespoke garden rooms, garden saunas and fitted joinery, designed and built by {OWNER}. "
                           f"Based in {VILLAGE}, {COUNTY}.",
            "logo": url() + "assets/img/mark-white.png",
            "founder": {"@type": "Person", "@id": url() + "#paul", "name": OWNER, "jobTitle": "Founder and carpenter",
                        "worksFor": {"@id": url() + "#business"}},
            "areaServed": [{"@type": "GeoCircle", "name": f"{n} and the surrounding area",
                            "geoMidpoint": {"@type": "GeoCoordinates", "latitude": la, "longitude": lo},
                            "geoRadius": round(mi * 1609.344)} for n, la, lo, mi in CIRCLES]
                          + [{"@type": "Place", "name": t} for t in TOWNS],
            "knowsAbout": ["Garden rooms", "Garden offices", "Garden saunas", "Bespoke joinery", "Shou sugi ban cladding",
                           "Millboard decking and cladding"],
        })
        if PROFILES:
            data["sameAs"] = PROFILES
    return data


def plain(fragment):
    return html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", fragment))).strip()


def questions(text):
    """The questions a visitor can open on the page, so the markup always says what the page says."""
    out = []
    for q, a in re.findall(r"<details[^>]*>\s*<summary>(.*?)</summary>(.*?)</details>", text, re.S):
        out.append({"@type": "Question", "name": plain(q), "acceptedAnswer": {"@type": "Answer", "text": plain(a)}})
    return out


def structured(page, text, title, desc, share):
    s, here = PAGES[page], url(page)
    article = s.get("article")
    image = {"@type": "ImageObject", "@id": here + "#image", "url": f"{url()}assets/img/{share[0]}", "width": 1200, "height": 630,
             "caption": "Design concept: " + share[1]}
    web = {"@type": s.get("kind", "WebPage"), "@id": here + "#page", "url": here, "name": title, "description": desc,
           "inLanguage": "en-GB", "isPartOf": {"@id": url() + "#website"}, "about": {"@id": url() + "#business"},
           "primaryImageOfPage": {"@id": here + "#image"}}
    graph = [business(page in ("", "about", "contact")),
             {"@type": "WebSite", "@id": url() + "#website", "url": url(), "name": NAME, "inLanguage": "en-GB",
              "publisher": {"@id": url() + "#business"}}, web, image]
    if page:
        trail = [""] + ["/".join(page.split("/")[:i + 1]) for i in range(page.count("/") + 1)]
        web["breadcrumb"] = {"@id": here + "#crumbs"}
        graph.append({"@type": "BreadcrumbList", "@id": here + "#crumbs", "itemListElement": [
            {"@type": "ListItem", "position": i + 1, "name": PAGES[p]["crumb"], "item": url(p)} for i, p in enumerate(trail)]})
    services = s.get("service") or []
    for i, name in enumerate([services] if isinstance(services, str) else services):
        graph.append({"@type": "Service", "@id": f"{here}#service{i + 1 if i else ''}", "name": name, "url": here,
                      "serviceType": "Garden room design and construction" if "arden rooms" in name else name,
                      "provider": {"@id": url() + "#business"},
                      "areaServed": [{"@type": "Place", "name": t} for t in s.get("towns", TOWNS)]})
    if article:
        h1 = plain(re.search(r"<h1[^>]*>(.*?)</h1>", text, re.S).group(1))
        graph.append({"@type": "Article", "@id": here + "#article", "headline": h1, "description": desc,
                      "datePublished": article, "dateModified": s.get("updated", article), "inLanguage": "en-GB",
                      "image": {"@id": here + "#image"}, "mainEntityOfPage": {"@id": here + "#page"},
                      "author": {"@id": url() + "#business"}, "publisher": {"@id": url() + "#business"}})
    faq = questions(text)
    if faq:
        graph.append({"@type": "FAQPage", "@id": here + "#faq", "isPartOf": {"@id": here + "#page"}, "mainEntity": faq})
    if page == "gallery":
        web["hasPart"] = [
            {"@type": "ImageObject", "name": r["title"], "contentUrl": f"{url()}{r['src']}", "thumbnailUrl": f"{url()}{r['sm']}",
             "caption": r["title"] if r["own"] else f"Design concept: {r['title']}"}
            for r in entries("gallery") + entries("galleryInteriors")]
    return json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")


FONTS = ("https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400"
         "&family=Jost:wght@300;350;400;500&display=swap")


def head(root, page, text, title, desc):
    share = PAGES[page].get("share", SHARE)
    t, d, img = html.escape(title), html.escape(desc), f"{url()}assets/img/{share[0]}"
    kind = "article" if PAGES[page].get("article") else "website"
    hide = "" if LIVE else '<meta name="robots" content="noindex">\n  '
    return f'''{hide}<link rel="canonical" href="{url(page)}">
  <meta property="og:type" content="{kind}">
  <meta property="og:site_name" content="{NAME}">
  <meta property="og:locale" content="en_GB">
  <meta property="og:url" content="{url(page)}">
  <meta property="og:title" content="{t}">
  <meta property="og:description" content="{d}">
  <meta property="og:image" content="{img}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="{share[1]}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{t}">
  <meta name="twitter:description" content="{d}">
  <meta name="twitter:image" content="{img}">
  <script type="application/ld+json">{structured(page, text, title, desc, share)}</script>
{styles(root)}'''


def styles(root):
    return f'''  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="{html.escape(FONTS)}" rel="stylesheet">
  <link rel="stylesheet" href="{root}assets/css/site.css">
  <link rel="icon" href="{root}assets/img/mark-white.png">
  <noscript><style>.reveal {{ opacity: 1; transform: none; }}</style></noscript>'''


# ---------- lists drawn from config.js ----------
def hero(root):
    s = entries("hero")[0]
    return (f'<div class="hero-slide active"><div class="ph"><picture><source media="(max-aspect-ratio: 3/4)" srcset="{root}{s["m"]}">'
            f'<img src="{root}{s["src"]}" alt="Cedar clad garden room on a stone terrace" fetchpriority="high"></picture></div></div>')


def uses(root):
    return "\n".join(
        f'''        <a class="use-card reveal" href="{link(root, "design" if "use" in u else "carpentry")}">
          <div class="ph"><img src="{root}{u["sm"]}" alt="{u["name"]}: design concept" loading="lazy"></div>
          <div class="txt"><h3>{html.escape(u["name"])}</h3><p>{u["line"]}</p></div>
        </a>''' for u in entries("uses"))


def gallery(root):
    ratios = ["4/5", "3/2", "1/1", "3/2", "4/5", "3/2"]
    return "\n".join(
        f'''        <button class="g-item reveal" data-i="{i}" style="--ar:{ratios[i % 6]}" aria-label="Open {g["title"]}">
          <div class="ph"><img src="{root}{g["sm"]}" alt="{g["title"]}{"" if g["own"] else ": design concept"}" loading="{"eager" if i < 2 else "lazy"}"></div>
          <span class="cap"><span>{g["title"]}</span></span>
        </button>''' for i, g in enumerate(entries("gallery")))


# ---------- put it together ----------
def region(text, name, content, page, needed=False):
    pattern = re.compile(r"(<!-- build:" + name + r" -->).*?([ \t]*<!-- /build:" + name + r" -->)", re.S)
    if not pattern.search(text):
        if needed:
            problems.append(f"{page or 'home'}: no build:{name} markers")
        return text
    return pattern.sub(lambda m: f"{m.group(1)}\n  {content}\n{m.group(2)}", text, count=1)


def label_tables(text):
    """Copy each column heading onto its cells, so phones can show a table as stacked cards."""
    def one(m):
        table = m.group(0)
        heads = [re.sub(r"<[^>]+>", "", h).strip() for h in re.findall(r'<th scope="col">(.*?)</th>', table, re.S)]
        if not heads:
            return table

        def row(r):
            n = iter(heads)

            def cell(c):
                label = next(n, "")
                return f'<td data-label="{html.escape(html.unescape(label))}">' if label else "<td>"
            return re.sub(r'<td(?: data-label="[^"]*")?>', cell, r.group(0))
        return re.sub(r"<tr>.*?</tr>", row, table, flags=re.S)
    return re.sub(r'<div class="table-scroll">.*?</table>', one, text, flags=re.S)


def stamp(text, root, folder):
    text = label_tables(text)
    text = re.sub(r'((?:src|href)="[^"]*assets/(?:css|js)/[\w-]+\.(?:css|js))(?:\?v=\d+)?"', rf'\1?v={VERSION}"', text)
    return stamp_sizes(text, folder)


def build_page(page):
    path = os.path.join(page, "index.html") if page else "index.html"
    root = "../" * (page.count("/") + 1) if page else ""
    text = read(path)
    title = html.unescape(re.search(r"<title>(.*?)</title>", text).group(1))
    desc = html.unescape(re.search(r'<meta name="description" content="([^"]*)"', text).group(1))
    if len(title) > 65:
        problems.append(f"{page or 'home'}: title is {len(title)} characters; keep it to 65")
    if not 70 <= len(desc) <= 160:
        problems.append(f"{page or 'home'}: description is {len(desc)} characters; keep it between 70 and 160")
    if len(re.findall(r"<h1\b", text)) != 1:
        problems.append(f"{page or 'home'}: needs exactly one h1")
    if re.search("[\u2013\u2014]", text):
        problems.append(f"{page or 'home'}: has a long dash")
    text = re.sub(r'(<(p|span) [^>]*data-c="area"[^>]*>)[^<]*', lambda m: m.group(1) + AREA_TEXT, text)
    text = re.sub(r'(<(p|span) [^>]*data-c="response"[^>]*>)[^<]*', lambda m: m.group(1) + RESPONSE, text)
    text = region(text, "header", header(root, PAGES[page]["nav"]), page, True)
    text = region(text, "footer", footer(root), page, page != "design")
    text = region(text, "crumbs", crumbs(root, page), page)
    text = region(text, "hero", hero(root), page, page == "")
    text = region(text, "uses", uses(root).strip(), page, page == "")
    text = region(text, "gallery", gallery(root).strip(), page, page == "gallery")
    text = region(text, "head", head(root, page, text, title, desc), page, True)
    write(path, stamp(text, root, page))
    return title, desc


def check_links():
    for page in list(PAGES) + ["404"]:
        path = "404.html" if page == "404" else os.path.join(page, "index.html")
        text = read(path)
        for ref in set(re.findall(r'(?:href|src)="([^"#?]+)', text)):
            if re.match(r"(https?:|mailto:|tel:|data:)", ref):
                continue
            target = os.path.join(ROOT, ref[len(BASE):]) if ref.startswith("/") else os.path.join(ROOT, "" if page == "404" else page, ref)
            if ref.endswith("/"):
                target = os.path.join(target, "index.html")
            if not os.path.exists(target):
                problems.append(f"{path}: broken link {ref}")


def main():
    info = {p: build_page(p) for p in PAGES}

    text = read("404.html")
    text = region(text, "links", f'''<a class="btn btn-primary" href="{BASE}design/">Design my room</a>
          <a class="btn btn-ghost" href="{BASE}">Home page</a>''', "404", True)
    text = region(text, "scripts", f'''<script src="{BASE}assets/js/config.js"></script>
  <script src="{BASE}assets/js/site.js"></script>''', "404", True)
    text = region(text, "header", header(BASE, ""), "404", True)
    text = region(text, "footer", footer(BASE), "404", True)
    text = region(text, "head", styles(BASE).strip(), "404", True)
    write("404.html", stamp(text, BASE, ""))

    listed = [p for p in PAGES if not PAGES[p].get("hidden")]
    rows = "".join(f"  <url><loc>{url(p)}</loc></url>\n" for p in listed)
    write("sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n'
          f'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{rows}</urlset>\n')

    write("robots.txt", "# Everyone is welcome, including AI search and assistants.\nUser-agent: *\nAllow: /\n\n"
          + "".join(f"User-agent: {b}\n" for b in AI_CRAWLERS) + f"Allow: /\n\nSitemap: {url()}sitemap.xml\n")

    write("_redirects", "# Netlify: old addresses go to the new ones\n/index.html / 301\n"
          + "".join(f"/{p}.html /{p}/ 301\n" for p in OLD_PAGES))

    def section(name, keys):
        return f"## {name}\n\n" + "".join(f"- [{PAGES[k]['crumb']}]({url(k)}): {info[k][1]}\n" for k in keys) + "\n"

    write("llms.txt", f"# {NAME}\n\n"
          f"> {NAME} designs and builds bespoke garden rooms, garden saunas and fitted joinery. It is run by {OWNER} and based in "
          f"{VILLAGE}, {COUNTY}, England.\n\n"
          f"- Services: bespoke garden rooms, garden saunas, fitted joinery and carpentry, Millboard decking and cladding\n"
          f"- Area served: {', '.join(TOWNS)} and nearby villages\n"
          f"- Phone and WhatsApp: {PHONE}\n- Email: {EMAIL}\n"
          "- Consultations: free, at the client's home, with no obligation\n"
          "- Prices: every project is made to measure and quoted individually after a consultation\n"
          "- Images on the site are design concepts unless a caption says otherwise\n\n"
          + section("Services", ["garden-rooms", "saunas", "carpentry", "design", "book"])
          + section("About", ["about", "questions", "contact"])
          + section("Guides", [k for k in PAGES if k.startswith("guides/")])
          + section("Areas", [k for k in PAGES if k.startswith("areas/")]).rstrip() + "\n")

    check_links()
    if not LIVE:
        print("NOTE     The site is hidden from search engines (LIVE = False in tools/site_settings.py).")
    for p in problems:
        print("PROBLEM ", p)
    print(f"{len(PAGES)} pages. " + (f"{len(changed)} files {'out of date' if CHECK else 'updated'}: {', '.join(changed)}" if changed else "Nothing to update."))
    if problems or (CHECK and changed):
        sys.exit(1)


main()
