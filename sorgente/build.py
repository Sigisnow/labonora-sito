#!/usr/bin/env python3
"""Genera il sito La Bonora: pagine HTML statiche con intestazione e piè di pagina comuni.
dist/      -> sito completo (GitHub Pages o qualsiasi hosting statico)
artifact/  -> stessa cosa, con index.html senza <html>/<head> (formato anteprima)"""
import os, re, shutil, json
ROOT = os.path.dirname(os.path.abspath(__file__))
SRC, DIST, ART = (os.path.join(ROOT, d) for d in ("src", "dist", "artifact"))

SITE = "https://www.labonora.it"
# Lancio: BONORA_LAUNCH=1 toglie il blocco ai motori di ricerca, scrive CNAME, sitemap e robots per www.labonora.it
LAUNCH = os.environ.get("BONORA_LAUNCH") == "1"
BASE = "/" if LAUNCH else "/labonora-sito/"
FONTS = '<link rel="preload" href="assets/fonts/playfair-display-latin-900-normal.woff2" as="font" type="font/woff2" crossorigin>'
# indirizzo dell'App web Google (finisce con /exec). Vuoto = modulo in modalità demo.
API_URL = os.environ.get("BONORA_API_TEST", "https://script.google.com/macros/s/AKfycbwBWhMcpWKMKW-WkmyquVJ0OcdDrXVG7q4vhqIcb7bNOMID-pIekJxQ5zXmHfZaMXQc/exec")
WA, WA_TXT, TEL, TEL_TXT = "https://wa.me/393495069530", "349 506 9530", "tel:+390688376508", "06 8837 6508"

SCHEMA = {"@context": "https://schema.org", "@type": "BarOrPub", "name": "La Bonora – Laboratorio di Cibi e Alcolici",
          "url": SITE + "/", "telephone": "+39 06 8837 6508", "email": "info@labonora.it",
          "address": {"@type": "PostalAddress", "streetAddress": "Largo Appio Claudio 344/348", "postalCode": "00174", "addressLocality": "Roma", "addressRegion": "RM", "addressCountry": "IT"},
          "openingHoursSpecification": [{"@type": "OpeningHoursSpecification", "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], "opens": "18:00", "closes": "02:00"}],
          "servesCuisine": ["Romana", "Burger", "Pinsa", "Cocktail"], "acceptsReservations": SITE + "/prenota.html", "hasMenu": SITE + "/menu.html",
          "sameAs": ["https://www.instagram.com/lab_bonora/", "https://www.facebook.com/labonora/"]}

def head(title, desc, path, extra=""):
    return f'''<title>{title}</title>
<meta name="claude:viewport-fit-sides" content="cover">
<meta name="robots" content="noindex, nofollow">
<meta name="description" content="{desc}">
<link rel="canonical" href="{SITE}/{"" if path == "index.html" else path}">
<meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:type" content="website"><meta property="og:locale" content="it_IT">
{FONTS}
<link rel="stylesheet" href="assets/style.css">{extra}'''

exec(open(os.path.join(ROOT, "pages.py"), encoding="utf-8").read())

SCRIPTS = '<script src="assets/menu-data.js"></script><script src="assets/site.js"></script>'
GTM_ID = "GTM-PKMNS8J5"
# Consent Mode v2: tutto negato finché il cliente non accetta nel banner (scelta salvata nel browser)
GTM_HEAD = ("<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}"
    "gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',wait_for_update:500});"
    "try{if(localStorage.getItem('bonora-consent')==='si')gtag('consent','update',{ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',analytics_storage:'granted'})}catch(e){}</script>"
    "<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],"
    "j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);"
    "})(window,document,'script','dataLayer','" + GTM_ID + "');</script>")
GTM_BODY = f'<noscript><iframe src="https://www.googletagmanager.com/ns.html?id={GTM_ID}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>'

def scripts(path, api):
    cfg = f'<script>window.BONORA_API={json.dumps(api)};</script>'
    if path == "staff.html": return cfg + '<script src="assets/staff.js"></script>'
    return cfg + SCRIPTS

LANGS = {"en": ("en", "en_GB", "English"), "zh": ("zh-Hans", "zh_CN", "中文")}

def page_url(lang, path):
    base = SITE + "/" + ("" if lang == "it" else lang + "/")
    return base + ("" if path == "index.html" else path)

def lang_links(html, lang, path):
    """Selettore di lingua e collegamenti hreflang."""
    up = "" if lang == "it" else "../"
    for l in ("it", "en", "zh"):
        href = (up + path) if l == "it" else (path if l == lang else up + l + "/" + path)
        html = html.replace(f"@@L:{l}@@", href)
        html = re.sub(r'@@[cC]:' + l + r'@@(="")?', 'aria-current="true"' if l == lang else "", html)
    alt = "".join(f'<link rel="alternate" hreflang="{h}" href="{page_url(l, path)}">' for l, h in (("it", "it"), ("en", "en"), ("zh", "zh-Hans")))
    alt += f'<link rel="alternate" hreflang="x-default" href="{page_url("it", path)}">'
    return html.replace("</head>", alt + "\n</head>", 1)

def translate_doc(html, lang, path, missing):
    """Traduce testi e attributi di una pagina già costruita in italiano."""
    import translations as tr
    from bs4 import BeautifulSoup, Comment
    i = 0 if lang == "en" else 1
    soup = BeautifulSoup(html, "html.parser")
    def t(core):
        if core in tr.T: return tr.T[core][i]
        if core not in tr.SAME and any(c.isalpha() for c in core): missing.add(core)
        return None
    for node in soup.find_all(string=True):
        if isinstance(node, Comment) or node.parent.name in ("script", "style"): continue
        core = node.strip()
        if not core: continue
        new = t(core)
        if new is not None:
            lead = node[:len(node) - len(node.lstrip())]; trail = node[len(node.rstrip()):]
            node.replace_with(lead + new + trail)
    for tag in soup.find_all(True):
        for a in ("alt", "title", "aria-label", "placeholder"):
            v = tag.get(a)
            if isinstance(v, str) and v.strip():
                new = t(v.strip())
                if new is not None: tag[a] = new
        if tag.name == "meta" and (tag.get("name") == "description" or tag.get("property") in ("og:title", "og:description")):
            new = t(tag.get("content", "").strip())
            if new is not None: tag["content"] = new
    out = str(soup)
    out = out.replace('<html lang="it">', f'<html lang="{LANGS[lang][0]}">', 1)
    out = out.replace('content="it_IT"', f'content="{LANGS[lang][1]}"')
    out = out.replace(f'href="{SITE}/{"" if path == "index.html" else path}"', f'href="{page_url(lang, path)}"', 1)
    # percorsi: le pagine in /en/ e /zh/ stanno una cartella più giù
    for a in ('src="', 'href="', 'srcset="', ', '):
        out = out.replace(a + "img/", a + "../img/").replace(a + "assets/", a + "../assets/")
    out = out.replace("../assets/menu-data.js", f"../assets/menu-data.{lang}.js")
    return out

def menu_files(dest):
    """Scrive assets/menu-data.en.js e .zh.js traducendo il menu italiano."""
    import translations as tr, subprocess
    src = os.path.join(SRC, "assets", "menu-data.js")
    data = json.loads(subprocess.check_output(["node", "-e", "const w={};new Function('window',require('fs').readFileSync(process.argv[1],'utf8'))(w);process.stdout.write(JSON.stringify(w.BONORA_MENU))", src]))
    missing = set()
    for lang, i in (("en", 0), ("zh", 1)):
        m = json.loads(json.dumps(data))
        m["aggiornato"] = tr.MENU.get(m["aggiornato"], (m["aggiornato"],) * 2)[i]
        m["allergeni"] = {k: tr.ALLERGENI[int(k)][i] for k in m["allergeni"]}
        for s in m["sezioni"]:
            for k in ("titolo", "sottotitolo", "nota"):
                if k not in s: continue
                if s[k] in tr.MENU: s[k] = tr.MENU[s[k]][i]
                else: missing.add(s[k])
            for v in s["voci"]:
                if v.get("desc"):
                    if v["desc"] in tr.MENU: v["desc"] = tr.MENU[v["desc"]][i]
                    else: missing.add(v["desc"])
                elif tr.GLOSS.get(v["nome"]): v["desc"] = tr.GLOSS[v["nome"]][i]
                if isinstance(v.get("prezzo"), str) and v["prezzo"] in tr.PRICE_TXT: v["prezzo"] = tr.PRICE_TXT[v["prezzo"]][i]
        for d in dest:
            open(os.path.join(d, "assets", f"menu-data.{lang}.js"), "w", encoding="utf-8").write(
                "/* Generato dal build da menu-data.js: non modificare a mano. */\nwindow.BONORA_MENU = " + json.dumps(m, ensure_ascii=False, indent=1) + ";\n")
    return missing

def bust(html):
    """Aggiunge ?v=<impronta> a fogli di stile e script: dopo ogni aggiornamento il browser li riscarica."""
    import hashlib
    h = hashlib.sha1()
    for f in sorted(os.listdir(os.path.join(SRC, "assets"))):
        fp = os.path.join(SRC, "assets", f)
        if os.path.isfile(fp): h.update(open(fp, "rb").read())
    h.update(open(os.path.join(ROOT, "translations.py"), "rb").read())
    v = h.hexdigest()[:8]
    return re.sub(r'((?:\.\./)?assets/[\w.-]+\.(?:css|js))"', r'\1?v=' + v + '"', html)

def build():
    for d in (DIST, ART):
        shutil.rmtree(d, ignore_errors=True); shutil.copytree(os.path.join(SRC, "assets"), os.path.join(d, "assets")); shutil.copytree(os.path.join(SRC, "img"), os.path.join(d, "img"))
        for l in LANGS: os.makedirs(os.path.join(d, l), exist_ok=True)
    def doc(h, b, sc, live=False):
        gh, gb = (GTM_HEAD, GTM_BODY) if live else ("", "")
        return f'<!doctype html>\n<html lang="it">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n{gh}\n{h}\n</head>\n<body>\n{gb}\n{b}\n{sc}\n</body>\n</html>\n'
    missing = menu_files((DIST, ART))
    for path, (h, b) in PAGES.items():
        # il sito vero parla con il servizio Google; l'anteprima su Claude resta in demo
        for d, api in ((DIST, API_URL), (ART, "")):
            it = doc(h, b, scripts(path, api), live=bool(api) and path != "staff.html")
            if path == "staff.html":
                open(os.path.join(d, path), "w", encoding="utf-8").write(bust(it)); continue
            open(os.path.join(d, path), "w", encoding="utf-8").write(bust(lang_links(it, "it", path)))
            for l in LANGS:
                open(os.path.join(d, l, path), "w", encoding="utf-8").write(bust(lang_links(translate_doc(it, l, path, missing), l, path)))
    if LAUNCH: unblock()
    extras()
    print("pagine:", ", ".join(PAGES), "· lingue: it, " + ", ".join(LANGS), "· LANCIO" if LAUNCH else "· demo (noindex)")
    if missing: print("DA TRADURRE:", *sorted(missing), sep="\n  ")

def unblock():
    """Lancio: le pagine pubbliche diventano indicizzabili (la pagina staff no)."""
    for root, _, files in os.walk(DIST):
        for f in files:
            if not f.endswith(".html") or f == "staff.html": continue
            fp = os.path.join(root, f); h = open(fp, encoding="utf-8").read()
            h = re.sub(r'<meta[^>]*name="robots"[^>]*>', '<meta name="robots" content="index, follow">', h)
            open(fp, "w", encoding="utf-8").write(h)

OLD = [  # vecchi indirizzi WordPress -> pagine nuove (rimando permanente per Google e per i link salvati)
    ("menu", "menu.html"), ("il-menu", "menu.html"), ("eventi", "eventi.html"), ("bonora-family", "famiglia.html"),
    ("family", "famiglia.html"), ("contatti", "prenota.html"), ("prenota", "prenota.html"), ("prenotazioni", "prenota.html"),
    ("chi-siamo", "locale.html"), ("il-locale", "locale.html"), ("trattamento-dei-dati-cookie-policy", "privacy.html"),
    ("privacy-policy", "privacy.html"), ("shop", ""), ("negozio", ""), ("carrello", ""), ("cart", ""), ("checkout", ""), ("mio-account", ""), ("my-account", ""),
]

def extras():
    """404 intelligente, rimandi dai vecchi indirizzi; al lancio anche CNAME, sitemap e robots."""
    stub = lambda to: (f'<!doctype html><html lang="it"><head><meta charset="utf-8"><title>La Bonora</title>'
        f'<link rel="canonical" href="{SITE}/{to}"><meta name="robots" content="noindex">'
        f'<meta http-equiv="refresh" content="0; url={BASE}{to}"><script>location.replace("{BASE}{to}")</script></head>'
        f'<body><a href="{BASE}{to}">La Bonora</a></body></html>\n')
    for slug, to in OLD:
        os.makedirs(os.path.join(DIST, slug), exist_ok=True)
        open(os.path.join(DIST, slug, "index.html"), "w", encoding="utf-8").write(stub(to))
    rules = json.dumps([[k, v] for k, v in [("menu", "menu.html"), ("carta", "menu.html"), ("event", "eventi.html"), ("family", "famiglia.html"), ("famiglia", "famiglia.html"),
        ("contatt", "prenota.html"), ("prenot", "prenota.html"), ("book", "prenota.html"), ("dove", "prenota.html"), ("privacy", "privacy.html"), ("cookie", "privacy.html"),
        ("trattamento", "privacy.html"), ("locale", "locale.html"), ("chi-siamo", "locale.html"), ("giungla", "giungla.html"), ("salotto", "salotto.html"), ("conviviale", "conviviale.html")]])
    nf = (f'<!doctype html>\n<html lang="it">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
        f'<title>Pagina non trovata · La Bonora</title><meta name="robots" content="noindex">\n<base href="{BASE}">\n<link rel="stylesheet" href="assets/style.css">\n'
        '<script>(function(){var p=location.pathname.toLowerCase().replace(' + json.dumps(BASE) + ',"/"),R=' + rules + ',pre=/^\\/(en|zh)\\//.test(p)?p.slice(1,3)+"/":"";'
        'for(var i=0;i<R.length;i++){if(p.indexOf(R[i][0])>=0){location.replace(' + json.dumps(BASE) + '+pre+R[i][1]);return}}})();</script>\n</head>\n<body>\n'
        '<main class="wrap" style="padding-block:80px;max-width:760px"><p class="kick wine">Errore 404</p><h1 class="d" style="font-size:clamp(48px,9vw,96px)">Questa pagina non c\'è più</h1>'
        '<p class="lead" style="margin:16px 0 28px">Il sito è cambiato: trovi tutto qui.</p><div class="btns"><a class="btn fill" href="index.html">Home</a><a class="btn" href="menu.html">Menu</a><a class="btn" href="prenota.html">Prenota</a></div>'
        '<p style="margin-top:28px"><a href="en/index.html">English</a> · <a href="zh/index.html">中文</a></p></main>\n</body>\n</html>\n')
    open(os.path.join(DIST, "404.html"), "w", encoding="utf-8").write(nf)
    if not LAUNCH: return
    open(os.path.join(DIST, "CNAME"), "w").write("www.labonora.it\n")
    open(os.path.join(DIST, "robots.txt"), "w").write(f"User-agent: *\nDisallow: /staff.html\n\nSitemap: {SITE}/sitemap.xml\n")
    urls = []
    for path in PAGES:
        if path == "staff.html": continue
        alts = "".join(f'<xhtml:link rel="alternate" hreflang="{h}" href="{page_url(l, path)}"/>' for l, h in (("it", "it"), ("en", "en"), ("zh", "zh-Hans")))
        for l in ("it", "en", "zh"):
            urls.append(f"<url><loc>{page_url(l, path)}</loc>{alts}</url>")
    open(os.path.join(DIST, "sitemap.xml"), "w", encoding="utf-8").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + "\n".join(urls) + "\n</urlset>\n")

if __name__ == "__main__":
    build()
