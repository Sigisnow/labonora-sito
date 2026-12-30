# Contenuti del sito La Bonora: racconto "Che ti va stasera?" con le tre anime.
import json

SOULS = [  # ordine della serata
    dict(key="conviviale", file="conviviale.html", name="La Conviviale", moment="L'aperitivo", want="Un aperitivo", short="aperitivo",
         line="Stasera mi va qualcosa di sfizioso, e un bicchiere in compagnia.",
         motto="Nella giungla dovrai stare finché un 5 o un 8 non compare.", photo="n-tagliere", theme="wine"),
    dict(key="salotto", file="salotto.html", name="Il Salotto", moment="La cena", want="Una cena", short="cena",
         line="Stasera mi va di sedermi a tavola e mangiare bene.",
         motto="In amore e in cucina, ciò che è fatto troppo in fretta è fatto male.", photo="n-pancetta", theme="paper"),
    dict(key="giungla", file="giungla.html", name="La Giungla", moment="Il dopocena", want="Un drink", short="dopocena",
         line="Stasera mi va un bel drink, e di fare tardi.",
         motto="Il bere vince sempre sul male.", photo="n-negroni", theme="ink"),
]
OTHER = [("menu.html", "Menu"), ("locale.html", "Il locale"), ("eventi.html", "Eventi")]

def photo(name, alt, cap=None, pos="center", sizes="(max-width:760px) 100vw, 50vw", cls="", style=""):
    c = f'<figcaption>{cap}</figcaption>' if cap else ""
    st = f' style="{style}"' if style else ""
    # WebP (più leggero) con JPG di riserva per i browser vecchi
    return (f'<figure class="photo {cls}"{st}><picture><source type="image/webp" srcset="img/{name}-s.webp 800w, img/{name}.webp 1600w" sizes="{sizes}">'
            f'<img src="img/{name}-s.jpg" srcset="img/{name}-s.jpg 800w, img/{name}.jpg 1600w" '
            f'sizes="{sizes}" alt="{alt}" loading="lazy" decoding="async" style="object-position:{pos}"></picture>{c}</figure>')

# Orari delle feste: compaiono in cima a ogni pagina e nella pagina Prenota fino al giorno dopo l'ultima data.
# Le stesse date sono in site.js (FESTE) per "aperti ora" e per gli orari prenotabili.
FESTE_FINO = "2027-01-03"
FESTE = [("Giovedì 24 dicembre, Vigilia", "12:00 – 17:30"),
         ("Venerdì 25 dicembre, Natale", "Chiuso"),
         ("Sabato 26 dicembre, Santo Stefano", "18:00 – 02:00 · serata con DJ"),
         ("Giovedì 31 dicembre", "Chiuso"),
         ("Venerdì 1 gennaio", "18:00 – 02:00"),
         ("Sabato 2 gennaio", "Aperti, 12:00 – 02:00")]
def feste_list():
    return '<ul class="feste-list">' + "".join(f'<li><span>{g}</span><b>{o}</b></li>' for g, o in FESTE) + '</ul>'
FESTE_BANNER = (f'<details class="feste" data-fino="{FESTE_FINO}"><summary><span class="wrap"><span>Orari delle feste</span>'
                '<span class="feste-sub">dal 24 dicembre al 2 gennaio</span><span class="feste-go">Vedi gli orari</span></span></summary>'
                f'<div class="wrap">{feste_list()}</div></details>')

def header(cur):
    want = "".join(f'<a href="{s["file"]}"{" aria-current=" + chr(34) + "page" + chr(34) if s["file"] == cur else ""}><span>{s["want"]}</span><small>{s["name"]}</small></a>' for s in SOULS)
    other = "".join(f'<a href="{h}"{" aria-current=" + chr(34) + "page" + chr(34) if h == cur else ""}>{t}</a>' for h, t in OTHER)
    return f'''<header class="top"><div class="langbar"><div class="wrap"><div class="langs" role="group" aria-label="Lingua"><a href="@@L:it@@" hreflang="it" lang="it" @@C:it@@>IT</a><a href="@@L:en@@" hreflang="en" lang="en" @@C:en@@>EN</a><a href="@@L:zh@@" hreflang="zh-Hans" lang="zh-Hans" @@C:zh@@>中文</a></div></div></div><div class="wrap">
<a class="logo" href="index.html">La Bonora<small>Laboratorio di Cibi e Alcolici</small></a>
<button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav">Menu</button>
<nav class="nav" id="nav" aria-label="Principale"><span class="ask">Che ti va stasera?</span><div class="want">{want}</div>{other}<a class="cta" href="prenota.html"{" aria-current=" + chr(34) + "page" + chr(34) if cur == "prenota.html" else ""}>Prenota</a></nav>
</div></header>''' + FESTE_BANNER

FOOTER = f'''<footer class="foot"><div class="wrap">
<div class="foot-grid">
<div><p class="d" style="font-size:44px">La Bonora</p><p class="s it" style="font-size:20px;margin-top:8px">Laboratorio di Cibi e Alcolici. Aperitivo, cena e dopocena a Cinecittà, Roma.</p></div>
<div><h4>Che ti va stasera?</h4><ul>{"".join(f'<li><a href="{s["file"]}">{s["want"]} · {s["name"]}</a></li>' for s in SOULS)}</ul></div>
<div><h4>Il locale</h4><ul><li><a href="menu.html">Menu</a></li><li><a href="locale.html">Il locale</a></li><li><a href="eventi.html">Eventi</a></li><li><a href="famiglia.html">La famiglia</a></li><li><a href="prenota.html">Prenota</a></li></ul></div>
<div><h4>Contatti</h4><ul><li>Largo Appio Claudio 344/348, Roma</li><li>Lun–Gio 18:00 – 02:00 · Ven–Dom 12:00 – 02:00</li><li><a href="{TEL}">{TEL_TXT}</a></li><li><a href="{WA}">WhatsApp {WA_TXT}</a></li><li><a href="mailto:info@labonora.it">info@labonora.it</a></li><li><a href="https://www.instagram.com/lab_bonora/">@lab_bonora</a></li></ul></div>
</div>
<div class="legal"><span>La Bonora S.r.l. · Largo Appio Claudio 344 · 00174 Roma · P.IVA e C.F. 14928281006 · REA RM-1555959</span><span><a href="privacy.html">Privacy e cookie</a> · <button type="button" class="linkbtn" data-cookie-prefs>Preferenze cookie</button> · La società ha ricevuto nel 2020 aiuti di stato pubblicati sul RNA, sezione trasparenza.</span></div>
</div></footer>
<nav class="actionbar" aria-label="Azioni rapide"><a class="fill" href="prenota.html">Prenota</a><a href="{WA}">WhatsApp</a><a href="{TEL}">Chiama</a></nav>'''

PAGES = {}
def page(path, title, desc, body, extra=""):
    PAGES[path] = (head(title, desc, path, extra), header(path) + "<main>" + body + "</main>" + FOOTER)

def big_title(t, lead):
    return f'''<section style="padding-block:44px 24px;border-bottom:var(--rule);display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:16px 40px">
<h1 class="d" style="font-size:clamp(72px,13vw,170px)">{t}</h1><p class="lead" style="max-width:420px">{lead}</p></section>'''

# ---------------- HOME ----------------
souls_cards = "".join(f'''<a class="soul" href="{s["file"]}">{photo(s["photo"], s["name"] + ", " + s["moment"].lower(), sizes="(max-width:900px) 100vw, 33vw")}
<p class="kick wine"><span class="n">{i+1}</span> · {s["moment"]}</p><p class="want-line">{s["line"]}</p><h3 class="d">{s["name"]}</h3><p class="motto">“{s["motto"]}”</p><span class="go">Scopri {s["name"]} →</span></a>''' for i, s in enumerate(SOULS))

page("index.html", "La Bonora · Cocktail bar e cucina a Cinecittà",
     "La Bonora, Laboratorio di Cibi e Alcolici a Cinecittà, Tuscolana: aperitivo, cena e cocktail bar fino alle 02. Tre anime in un solo locale, a Largo Appio Claudio.",
     f'''
<section class="entrance mast" aria-label="L'ingresso"><div class="wrap" style="position:relative">
<span class="rays" aria-hidden="true"></span>
<p class="mast-line"><span>Appio Claudio · Roma</span><span>Laboratorio di Cibi e Alcolici</span></p>
<h1>La Bonora</h1>
<div class="entrance-text">
<p class="motto-tag">Si mangia. Si beve. Si sta.</p>
<div class="side">
<p class="lead">Alla Bonora mettiamo al centro il gusto e la qualità: materie prime selezionate, distillati di prima scelta e passione in ogni dettaglio.</p>
<div class="btns"><a class="btn fill" href="prenota.html">Prenota un tavolo</a><a class="btn" href="#anime">Che ti va stasera?</a></div>
</div>
</div>
<div class="hero-row">{photo("n-burger", "Il burger con le patate, servito in padella", sizes="(max-width:760px) 100vw, 40vw")}{photo("n-rosa", "Un cocktail rosa nella coppa, al bancone", sizes="(max-width:760px) 50vw, 30vw")}{photo("n-bollito", "Le sfere romane di bollito su salsa di pomodoro", sizes="(max-width:760px) 50vw, 30vw")}</div>
<div class="facts">
<div><p class="kick">Stasera</p><p class="v" data-open-now>Lun–Gio 18:00 – 02:00 · Ven–Dom 12:00 – 02:00</p></div>
<div><p class="kick">Dove</p><p class="v">Largo Appio Claudio 344/348</p></div>
<div><p class="kick">Telefono</p><p class="v"><a href="{TEL}" style="text-decoration:none">{TEL_TXT}</a></p></div>
<div><p class="kick">WhatsApp</p><p class="v"><a href="{WA}" style="text-decoration:none">{WA_TXT}</a></p></div>
</div>
</div></section>
<div class="wave" aria-hidden="true" style="margin-top:40px"></div>

<section class="sec" id="anime" aria-labelledby="anime-h"><div class="wrap">
<div class="sec-head"><h2 class="d" id="anime-h">Che ti va stasera?</h2><p class="lead">Le tre anime della Bonora, una dopo l'altra, dalle 18 alle 02. Scegli tu da dove cominciare.</p></div>
<div class="souls">{souls_cards}</div>
</div></section>

<section class="sec" aria-labelledby="lab-h"><div class="wrap">
<div class="split">
{photo("bancone", "Il bancone verde de La Bonora con la bottigliera", pos="center 60%")}
<div>
<p class="kick wine">Il Lab</p>
<h2 class="d" id="lab-h" style="font-size:clamp(48px,7vw,84px);margin:8px 0 24px">Un vero laboratorio di cibi e alcolici</h2>
<div class="body">
<p>Prodotti di alta qualità incontrano l'estro dei nostri chef e dei nostri bartender. Tutto è fatto in casa, al momento: dai primi della tradizione romana ai burger, dai liquori infusi ai drink affumicati sotto la campana.</p>
<p>Al centro c'è il bancone, con la bottigliera alle spalle e la cucina a vista. Fuori, il patio sulla piazza di Largo Appio Claudio, con i funghi di calore per l'inverno. Piatti light, vegani, vegetariani e per celiaci.</p>
</div>
<p style="margin-top:24px"><a class="btn" href="locale.html">Scopri il locale</a></p>
</div>
</div>
</div></section>

<section class="sec" aria-label="Dal nostro Instagram"><div class="wrap">
<div class="sec-head"><h2 class="d" style="font-size:clamp(40px,5vw,60px)">@lab_bonora</h2><a class="btn" href="https://www.instagram.com/lab_bonora/">Seguici su Instagram</a></div>
<div class="strip">{photo("n-verde-close","Un cocktail verde con marshmallow tostato",sizes="25vw")}{photo("n-ragu","Fettuccine al ragù di cinghiale",sizes="25vw")}{photo("n-mojito-close","Un Mojito con lime e menta",sizes="25vw")}{photo("n-ricotta","La scomposta di ricotta e visciole",sizes="25vw")}</div>
</div></section>

<section class="band ink" style="margin-top:72px" aria-labelledby="menu-h"><div class="wrap band-grid">
<div><p class="kick">La carta</p><h2 class="d" id="menu-h" style="margin:8px 0 12px">Cosa si mangia, cosa si beve</h2><p class="s" style="font-size:22px;line-height:1.3">Fritti, pinse, burger e primi romani. Dodici cocktail della casa, i classici e i vini al calice.</p></div>
<div class="links-col"><a href="menu.html#p-cucina">Menu di cucina →</a><a href="menu.html#p-dopocena">Cocktail e vini →</a></div>
</div></section>
''', extra='\n<meta property="og:image" content="' + SITE + '/img/n-burger.jpg">\n<script type="application/ld+json">' + json.dumps(SCHEMA, ensure_ascii=False) + "</script>")

# ---------------- LE TRE ANIME ----------------
def others_for(key):
    rest = [s for s in SOULS if s["key"] != key]
    return '<nav class="others" aria-label="Le altre anime">' + "".join(
        f'<a href="{s["file"]}"><p class="kick">{s["want"]} · {s["moment"].lower()}</p><p class="d">{s["name"]} →</p></a>' for s in rest) + "</nav>"

def soul_page(key, title, desc, intro, gallery, features, menu_title, menu_lead, extra_section=""):
    s = next(x for x in SOULS if x["key"] == key); i = SOULS.index(s)
    g = photo(gallery[0][0], gallery[0][1], pos=gallery[0][2] if len(gallery[0]) > 2 else "center", sizes="(max-width:760px) 100vw, 66vw") + \
        "".join(photo(p[0], p[1], pos=p[2] if len(p) > 2 else "center", sizes="(max-width:760px) 100vw, 33vw") for p in gallery[1:])
    page(s["file"], title, desc, f'''
<section class="room-hero {s["theme"]}"><div class="wrap">
<p class="kick">{s["moment"]} · {s["want"]}</p>
<div class="room-hero-grid"><h1 class="d">{s["name"].replace(" ", "<br>", 1)}</h1><div><p class="lead">{s["line"]}</p><p class="s" style="font-size:19px;line-height:1.45;margin-top:14px;opacity:.9">{intro}</p></div></div>
<p class="motto-big">“{s["motto"]}”</p>
</div></section>
<div class="wrap">
<div class="gallery">{g}</div>
<div class="feature-list">{"".join(f'<div><p class="kick wine">{k}</p><h3>{t}</h3><p>{p}</p></div>' for k, t, p in features)}</div>
{extra_section}
<section class="sec" aria-labelledby="carta-h">
<div class="sec-head"><h2 class="d" id="carta-h">{menu_title}</h2><p class="lead">{menu_lead}</p></div>
<div data-menu="sala:{key}" data-cols="3"><p class="note-line">Caricamento del menu…</p></div>
<p class="note-line">Prezzi in euro · servizio € 1 · i numeri sono gli allergeni, elenco completo nella <a href="menu.html#allergeni">pagina Menu</a> · piatti vegani, vegetariani e senza glutine su richiesta</p>
</section>
<section class="band wine" style="margin-top:64px" aria-label="Prenota"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:24px;padding-left:max(20px,env(safe-area-inset-left,0px));padding-right:max(20px,env(safe-area-inset-right,0px))">
<div><h2 class="d" style="font-size:clamp(36px,5vw,56px)">Ti va {s["want"].lower()}?</h2><p class="s" style="font-size:21px;margin-top:6px">Prenota il tavolo: dentro o fuori, nel patio.</p></div>
<a class="btn light" href="prenota.html#{s["short"]}">Prenota</a>
</div></section>
{others_for(key)}
</div>''')

soul_page("conviviale", "Aperitivo e apericena a Cinecittà · La Conviviale · La Bonora",
    "L'aperitivo de La Bonora a Cinecittà, Tuscolana: fritti, taglieri e pinse da condividere, un drink e la compagnia giusta. Ogni sera dalle 18.",
    "La Conviviale è l'anima dello stare insieme: quadri alle pareti, musica, tavoli da condividere e qualcosa da mangiare con le mani.",
    [("sala-viola", "La sala viola, con amici ai tavoli", "center 55%"), ("n-tagliere-close", "Il tagliere dei fritti con prosciutto e bruschetta"), ("n-birra-snack", "Una birra alla spina con patatine e arachidi")],
    [("Da prendere con le mani", "Apericombo, fritti e chips", "Apericombo con mini burger, arrosticini o il tagliere apelab; supplì, montanarine, chips."),
     ("Un impasto, molte idee", "Pinse", "Dalla Margherita alla mortadella, burrata e pistacchio."),
     ("Da condividere", "Taglieri", "Salumi e formaggi scelti, per due o per tutto il tavolo.")],
    "Da condividere", "Fritti, antipasti e pinse, da accompagnare con un drink.",
    extra_section='<div class="strip" style="margin-top:16px">' + photo("n-bollito-close", "Una sfera romana di bollito", sizes="25vw") + photo("pinsa", "Una pinsa appena sfornata", sizes="25vw") + photo("n-negroni-close", "Un Negroni con la scorza d'arancia", sizes="25vw") + photo("aperitivo", "Il tagliere dell'aperitivo", sizes="25vw") + "</div>")

soul_page("salotto", "Cena a Cinecittà, cucina romana e burger · Il Salotto · La Bonora",
    "La cena de La Bonora a Cinecittà: primi della tradizione romana, Amatriciana in cornucopia, tartare, burger fatti in casa e dolci. Prenota il tuo tavolo.",
    "Il Salotto è l'anima della casa: la cucina di famiglia, la tradizione romana e i nostri burger, da gustare con calma, seduti a tavola.",
    [("sala-vinili", "La saletta con la parete di vinili e il tavolo di legno", "center 55%"), ("n-pancetta", "Pancetta di maiale laccata su purea di patate"), ("n-ragu", "Fettuccine al ragù di cinghiale")],
    [("Tradizione", "Primi romani", "Amatriciana in cornucopia, fettuccine al ragù di cinghiale."),
     ("Fatti in casa", "Burger", "Otto burger con patatine fritte, anche vegetariani."),
     ("Per finire", "Dolci", "Tiramisù, Tarte Tatin, crema Maria Luisa.")],
    "La cena", "Tradizione romana e nuove idee. Tutti i burger con patatine fritte.",
    extra_section='<div class="strip" style="margin-top:16px">' + photo("n-burger-close", "Il burger da vicino", sizes="25vw") + photo("cornucopia", "L'Amatriciana in cornucopia", sizes="25vw") + photo("tartare-firma", "Tartare di manzo", sizes="25vw") + photo("n-ricotta-close", "La scomposta di ricotta e visciole", sizes="25vw") + "</div>")

soul_page("giungla", "Cocktail bar a Cinecittà aperto fino alle 02 · La Giungla · La Bonora",
    "Il dopocena de La Bonora a Cinecittà: cocktail della casa con infusi fatti da noi, drink affumicati e oltre 600 distillati. Aperti fino alle 02.",
    "La Giungla è l'anima del bancone: piante, luci basse, il divano Chesterfield e una bottigliera di oltre 600 distillati.",
    [("giungla-sala", "La sala verde con le piante e i tavoli", "center 50%"), ("n-verde", "Un cocktail verde con marshmallow tostato"), ("n-rosa-close", "Un cocktail rosa con fili di peperoncino")],
    [("Della casa", "Dodici cocktail nostri", "Dal Valium al Dark Side, con infusi fatti da noi come il gin al pepe rosa."),
     ("Sotto la campana", "Affumicatura", "Su qualunque cocktail, con la spezia che preferisci."),
     ("Food pairing", "Cocktail e piatto", "Scegli il piatto: il bartender ti prepara il drink che lo esalta.")],
    "I Cocktail", "Della casa, classici e senza tempo, e anche zero alcol.",
    extra_section='<div class="strip" style="margin-top:16px">' + photo("n-negroni", "Un Negroni al bancone", sizes="25vw") + photo("n-mojito", "Un Mojito con lime e menta", sizes="25vw") + photo("fiamma", "Un cocktail flambato", sizes="25vw") + photo("n-birra", "Una birra alla spina", sizes="25vw") + "</div>")

# ---------------- MENU ----------------
page("menu.html", "Menu · La Bonora", "Il menu de La Bonora a Cinecittà: fritti, pinse, primi romani, burger, dolci e la carta del dopocena con i cocktail della casa.", '''
<div class="wrap">''' + big_title("Il menu", 'Cucina, cocktail e vini. Aggiornato: <span data-menu-date>novembre 2026</span>.') + '''
<div style="padding-top:28px"><div class="tabs" role="tablist" aria-label="Carte">
<button type="button" role="tab" id="t-cucina" aria-controls="p-cucina" aria-selected="true">Cucina</button>
<button type="button" role="tab" id="t-dopocena" aria-controls="p-dopocena" aria-selected="false">Drink e vini</button>
</div></div>
<section id="p-cucina" role="tabpanel" aria-labelledby="t-cucina"><div data-menu="cucina" data-cols="3"></div></section>
<section id="p-dopocena" role="tabpanel" aria-labelledby="t-dopocena" hidden><div data-menu="dopocena" data-cols="3"></div></section>
<p class="menu-foot">Prezzi in euro · servizio € 1</p>
<section class="sec" id="allergeni" aria-labelledby="all-h">
<div class="sec-head"><h2 class="d" id="all-h" style="font-size:clamp(40px,5vw,60px)">Allergeni</h2><p class="lead">Accanto a ogni piatto trovi i riferimenti. Per qualsiasi dubbio, chiedi al personale.</p></div>
<div class="allergens" data-allergens></div>
</section>
</div>''')

# ---------------- IL LOCALE ----------------
page("locale.html", "Il locale · La Bonora", "Il locale de La Bonora a Largo Appio Claudio: tre sale, il bancone con 600 distillati, la cucina a vista e il patio sulla piazza. Feste private e parcheggi convenzionati.", f'''
<div class="wrap">''' + big_title("Il locale", "Entri per un drink, esci a chiusura. Colpa del bancone, delle luci e della nostra passione nel goderci ogni istante.") + f'''
<div class="gallery" style="padding-top:24px">{photo("bancone-2", "Il bancone verde con la scritta La Bonora", pos="center 60%", sizes="66vw")}{photo("ingresso-luci", "L'ingresso di sera, con l'insegna e le luci tra le piante", pos="center 12%", sizes="33vw")}{photo("sala-vinili", "La saletta con la parete di vinili e il tavolo di legno", sizes="33vw")}</div>
<section class="sec"><div class="split">
{photo("giungla-blu", "La sala con le gabbie e le luci blu")}
<div>
<p class="kick wine">Lo spazio</p>
<h2 class="d" style="font-size:clamp(44px,6vw,72px);margin:8px 0 24px">Una giungla a tua disposizione</h2>
<div class="body">
<p>Edera sui muri, rami che scendono dal soffitto, animali esotici che spuntano qua e là. Cuscini colorati, mattoni rossi, lampade retrò e una parete piena di quadri.</p>
<p>Al centro il bancone, con un'enorme bottigliera alle spalle e, sullo sfondo, la cucina a vista. Intorno, tre sale diverse con panche, sgabelli, tavoli e un divano Chesterfield.</p>
<p>Fuori c'è il patio sulla piazza di Largo Appio Claudio, con tavoli, piante e luci, e i funghi di calore per godersi l'aria aperta anche d'inverno.</p>
</div>
</div>
</div></section>
<div class="strip" style="margin-top:48px">{photo("lab-murale","La scritta LAB sul muro di mattoni",sizes="25vw")}{photo("gufo","Il gufo con la sveglia",sizes="25vw")}{photo("tucano","Il tucano sull'altalena",sizes="25vw")}{photo("scimmia","La scimmia lampada",sizes="25vw")}</div>
<div class="feature-list">
<div><p class="kick wine">Per le tue feste</p><h3>Uso esclusivo</h3><p>Una delle tre sale tutta per voi, o l'intero locale. Organizziamo anche catering in altre location.</p></div>
<div><p class="kick wine">Fuori</p><h3>Il patio</h3><p>Sulla piazza, con i funghi di calore nei mesi freddi.</p></div>
<div><p class="kick wine">Arrivare</p><h3>Parcheggi</h3><p>In zona ci sono parcheggi coperti convenzionati.</p></div>
</div>
</div>''')

# ---------------- EVENTI ----------------
page("eventi.html", "Eventi · La Bonora", "Le serate de La Bonora a Cinecittà: musica dal vivo, cene a tema, degustazioni di gin e whisky, feste in maschera e feste private.", f'''
<div class="wrap">''' + big_title("Eventi", "Si dice che per sopravvivere qui bisogna essere matti come un cappellaio. Matto.") + f'''
<section class="sec" aria-labelledby="next-h" style="padding-top:40px">
<p class="kick wine" id="next-h">Prossimi appuntamenti</p>
<div class="empty" style="margin-top:14px"><p class="s" style="font-size:22px;max-width:52ch">Il calendario delle prossime serate è in aggiornamento. Le date nuove escono prima su Instagram.</p><a class="btn ink" href="https://www.instagram.com/lab_bonora/">@lab_bonora</a></div>
</section>
<section class="sec" aria-labelledby="kinds-h">
<div class="sec-head"><h2 class="d" id="kinds-h">Le nostre serate</h2><p class="lead">Tante idee e quel pizzico di pazzia per rendere diverse le tue serate.</p></div>
<div class="kinds">
<div><p class="kick wine">Musica</p><h3>Live, sax set e disco</h3><p class="s" style="font-size:19px">Musica dal vivo, bartender show, show cooking, spettacoli di magia e danza.</p></div>
<div><p class="kick wine">In cucina</p><h3>Cene a tema</h3><p class="s" style="font-size:19px">Hamburger Day, Pasta Day, cena con menu arabo, apericena brasiliana, San Valentino.</p></div>
<div><p class="kick wine">Al bancone</p><h3>Serate drink</h3><p class="s" style="font-size:19px">Degustazioni di gin e whisky, Exotic e Tiki drink, Beer night, cocktail di San Patrizio.</p></div>
<div><p class="kick wine">In maschera</p><h3>Feste a tema</h3><p class="s" style="font-size:19px">Natale, Halloween, Carnevale, Día de los Muertos, Pin Up Party, Cosplay, karaoke.</p></div>
</div>
<div class="strip" style="margin-top:24px">{photo("natale","Le decorazioni di Natale",sizes="25vw")}{photo("bartender-drink","Il bartender al bancone",sizes="25vw")}{photo("neon-wilde","Il neon di Oscar Wilde",sizes="25vw")}{photo("versata","Un cocktail versato al bancone",sizes="25vw")}</div>
</section>
<section class="band wine" style="margin-top:64px" aria-labelledby="priv-h"><div class="band-grid" style="padding-left:max(20px,env(safe-area-inset-left,0px));padding-right:max(20px,env(safe-area-inset-right,0px))">
<div><p class="kick">Feste private</p><h2 class="d" id="priv-h" style="margin:8px 0 12px">Una sala tutta per voi</h2><p class="s" style="font-size:21px;line-height:1.35">Compleanni, lauree, aperitivi aziendali: una delle tre sale in esclusiva, o tutto il locale. Organizziamo anche catering in altre location.</p></div>
<div class="btns"><a class="btn light" href="{WA}">Scrivici su WhatsApp</a><a class="btn light" href="prenota.html">Richiedi una data</a></div>
</div></section>
</div>''')

# ---------------- PRENOTA ----------------
page("prenota.html", "Prenota · La Bonora", "Prenota un tavolo a La Bonora, Largo Appio Claudio 344/348, Roma: aperitivo, cena o dopocena, dentro o nel patio. Ti confermiamo noi.", f'''
<div class="wrap">''' + big_title("Prenota", "Dicci cosa ti va e quando: ti confermiamo noi, di solito in pochi minuti.") + f'''
<div class="book">
<div style="min-width:0">
<form id="booking" novalidate>
<fieldset><legend class="kick wine">1 · Che ti va?</legend>
<div class="choice">
<label><input type="radio" name="momento" value="aperitivo"><span class="n">Aperitivo</span><span class="t">La Conviviale</span></label>
<label><input type="radio" name="momento" value="cena"><span class="n">Cena</span><span class="t">Il Salotto</span></label>
<label><input type="radio" name="momento" value="dopocena"><span class="n">Dopocena</span><span class="t">La Giungla</span></label>
<label><input type="radio" name="momento" value="tutto" checked><span class="n">Un po' tutto</span><span class="t">la serata intera</span></label>
</div></fieldset>
<fieldset><legend class="kick wine">2 · Dove ti siedi?</legend>
<div class="choice three">
<label><input type="radio" name="dove" value="dentro" checked><span class="n">Dentro</span><span class="t">nel locale</span></label>
<label><input type="radio" name="dove" value="fuori"><span class="n">Fuori</span><span class="t">nel patio sulla piazza</span></label>
<label><input type="radio" name="dove" value="indifferente"><span class="n">Decidete voi</span><span class="t">va bene tutto</span></label>
</div></fieldset>
<fieldset><legend class="kick wine">3 · Quando e in quanti</legend>
<div class="fields">
<label class="f"><span>Giorno</span><input id="b-day" type="date" required aria-describedby="b-day-err"><small class="err" id="b-day-err" hidden></small></label>
<label class="f"><span>Ora</span><select id="b-time"></select></label>
<label class="f"><span>Persone</span><input id="b-people" type="number" min="1" max="40" value="2" inputmode="numeric"><small class="err" id="b-people-err" hidden></small></label>
</div></fieldset>
<fieldset><legend class="kick wine">4 · I tuoi dati</legend>
<div class="fields two">
<label class="f"><span>Nome</span><input id="b-name" type="text" autocomplete="name" placeholder="Il tuo nome"><small class="err" id="b-name-err" hidden></small></label>
<label class="f"><span>Cellulare</span><input id="b-phone" type="tel" autocomplete="tel" placeholder="333 000 0000"><small class="err" id="b-phone-err" hidden></small></label>
<label class="f"><span>Email (per la conferma)</span><input id="b-email" type="email" autocomplete="email" placeholder="nome@email.it"><small class="err" id="b-email-err" hidden></small></label>
<label class="f"><span>Compleanno, facoltativo</span><span class="bday"><select id="b-bday-d" aria-label="Giorno del compleanno" autocomplete="bday-day"><option value="">Giorno</option></select><select id="b-bday-m" aria-label="Mese del compleanno" autocomplete="bday-month"><option value="">Mese</option></select></span><small class="err" id="b-bday-err" hidden></small></label>
<label class="hp" aria-hidden="true">Non compilare<input id="b-hp" type="text" tabindex="-1" autocomplete="off"></label>
<label class="f full"><span>Note</span><textarea id="b-notes" placeholder="Occasione, intolleranze, seggiolone…"></textarea></label>
</div></fieldset>
<div class="checks">
<label><input type="checkbox" id="b-privacy"><span>Ho letto l'<a href="privacy.html">informativa privacy</a> e acconsento al trattamento dei dati per gestire la prenotazione. (obbligatorio)</span></label>
<small class="err" id="b-privacy-err" hidden style="color:var(--wine)"></small>
<label><input type="checkbox" id="b-mkt"><span>Voglio ricevere gli auguri di compleanno e poche novità l'anno via email o WhatsApp. (facoltativo)</span></label>
</div>
<div class="submit-row"><button class="btn fill" type="submit">Invia la richiesta</button><p>Per gruppi oltre 10 persone o per stasera è più veloce WhatsApp.</p></div>
<p class="err send-err" id="send-err" role="alert" hidden></p>
</form>
<div class="done" id="done" hidden tabindex="-1">
<p class="kick wine">Richiesta ricevuta</p>
<h3>Grazie, ci sentiamo a breve</h3>
<p class="s" style="font-size:21px" id="done-text"></p>
<p style="font-size:14px;color:var(--muted)" id="done-note"></p>
<div><button class="btn" type="button" id="done-again">Nuova prenotazione</button></div>
</div>
</div>
<aside aria-label="Contatti">
<p class="kick wine">Per stasera</p>
<h2 class="d" style="font-size:44px;margin-top:6px">Più veloce</h2>
<div class="quick"><a class="ink" href="{WA}"><span>WhatsApp</span><span>{WA_TXT} →</span></a><a href="{TEL}"><span>Telefono</span><span>{TEL_TXT} →</span></a></div>
<div style="border-top:var(--rule)">
<div class="contact"><p class="kick">Indirizzo</p><p class="v">Largo Appio Claudio 344/348, 00174 Roma</p></div>
<div class="contact"><p class="kick">Orari</p><p class="v">Lun–Gio 18:00 – 02:00 · Ven–Dom 12:00 – 02:00</p></div>
<div class="contact feste-box" data-fino="{FESTE_FINO}"><p class="kick wine">Orari delle feste</p>{feste_list()}</div>
<div class="contact"><p class="kick">Email</p><p class="v"><a href="mailto:info@labonora.it">info@labonora.it</a></p></div>
<div class="contact"><p class="kick">Parcheggio</p><p class="v">In zona ci sono parcheggi coperti convenzionati.</p></div>
</div>
<p style="margin-top:28px"><a class="btn" href="https://www.google.com/maps/search/?api=1&amp;query=La+Bonora+Largo+Appio+Claudio+344+Roma">Apri in Google Maps</a></p>
{photo("ingresso-luci", "L'ingresso di sera, con l'insegna e le luci tra le piante", sizes="33vw", style="margin-top:28px;aspect-ratio:4/5")}
</aside>
</div>
</div>''')

# ---------------- FAMIGLIA ----------------
page("famiglia.html", "La famiglia · La Bonora", "La Bonora e N'Antro Bistrot dell'Oste: due locali della famiglia Pulicati, uno accanto all'altro a Largo Appio Claudio, Roma.", '''
<div class="wrap">''' + big_title("La famiglia", "Una famiglia di ristoratori dal 1987. Il luogo può cambiare, la passione no.") + '''
<section class="sec" style="padding-top:40px"><div class="places">
<div class="place">''' + photo("ingresso-sera", "L'insegna de La Bonora", sizes="50vw") + '''<p class="kick wine">Largo Appio Claudio 344/348</p><h3 class="d">La Bonora</h3><p class="s" style="font-size:20px">Il Laboratorio di Cibi e Alcolici: aperitivo, cena e dopocena, tre anime in un solo locale.</p><a class="btn" href="index.html" style="align-self:flex-start">Sei qui</a></div>
<div class="place">''' + photo("nantro", "L'insegna di N'Antro", sizes="50vw", pos="center 30%") + '''<p class="kick wine">Largo Appio Claudio, accanto a La Bonora</p><h3 class="d">N'Antro</h3><p class="s" style="font-size:20px">Bistrot dell'Oste: la cucina di famiglia, a due passi da La Bonora.</p><a class="btn" href="https://www.instagram.com/nantrobistrotdelloste/" target="_blank" rel="noopener" style="align-self:flex-start">Instagram di N'Antro</a></div>
</div></section>
<section class="sec"><div class="strip">''' + photo("famiglia-tavola", "A tavola", sizes="25vw") + photo("cuoca", "In cucina", sizes="25vw") + photo("caffe", "Il caffè", sizes="25vw") + photo("salotto-sala", "Il Salotto", sizes="25vw") + '''</div></section>
</div>''')

# ---------------- PRIVACY ----------------
page("privacy.html", "Privacy e cookie · La Bonora", "Informativa privacy e cookie de La Bonora S.r.l.: prenotazioni, comunicazioni e cookie.", '''
<div class="wrap" style="padding-block:44px 24px">
<h1 class="d" style="font-size:clamp(56px,9vw,110px)">Privacy e cookie</h1>
<p class="lead" style="max-width:60ch;margin-top:12px">Come trattiamo i tuoi dati quando visiti il sito e quando prenoti un tavolo.</p>
<div class="policy">
<section><h2>Chi tratta i tuoi dati</h2><p>Il titolare del trattamento è La Bonora S.r.l., Largo Appio Claudio 344, 00174 Roma, P.IVA 14928281006. Per qualsiasi domanda sui tuoi dati scrivi a info@labonora.it.</p></section>
<section><h2>Quali dati raccogliamo</h2><p>Quando prenoti: nome, numero di cellulare, email (facoltativa), giorno, ora, numero di persone, le tue preferenze (aperitivo, cena, dopocena, dentro o fuori) e le note che scrivi. Se vuoi, anche il giorno e il mese del tuo compleanno e il consenso a ricevere nostre comunicazioni.</p><p>Quando navighi: i dati tecnici che ogni sito riceve (indirizzo IP, tipo di browser), registrati dal servizio che ospita il sito. Solo se accetti i cookie, anche i dati di navigazione raccolti dagli strumenti di Google per statistiche e pubblicità.</p></section>
<section><h2>Perché li usiamo</h2><p>Per gestire la tua prenotazione e contattarti per confermarla: è necessario per rispondere alla tua richiesta (art. 6.1.b del Regolamento UE 2016/679, GDPR).</p><p>Per farti gli auguri di compleanno e mandarti poche comunicazioni l'anno via email o WhatsApp, solo se ci hai dato il consenso (art. 6.1.a GDPR). Puoi revocarlo quando vuoi, anche rispondendo a un nostro messaggio.</p><p>Per misurare le visite al sito e l'efficacia della pubblicità, solo se accetti i cookie (art. 6.1.a GDPR), e per rispettare gli obblighi di legge (art. 6.1.c GDPR).</p></section>
<section><h2>Chi vede i tuoi dati</h2><p>Il personale de La Bonora e i fornitori che trattano i dati per nostro conto: Google (Fogli Google, dove sono archiviate le prenotazioni; Gmail, per le email di conferma; Google Tag Manager, Analytics e Ads, se accetti i cookie), Telegram (avvisa lo staff di ogni nuova prenotazione) e GitHub (ospita il sito).</p><p>Alcuni di questi fornitori possono trattare dati fuori dall'Unione europea, con le garanzie previste dal GDPR (decisione di adeguatezza UE-USA, clausole contrattuali tipo). Non vendiamo né cediamo i tuoi dati a nessuno.</p></section>
<section><h2>Per quanto tempo</h2><p>I dati delle prenotazioni per 24 mesi dalla data della prenotazione. I dati per gli auguri e le comunicazioni finché non revochi il consenso. I cookie di Google per la durata indicata da Google, al massimo 13 mesi.</p></section>
<section><h2>I tuoi diritti</h2><p>Puoi chiederci in ogni momento di vedere, correggere o cancellare i tuoi dati, di limitarne l'uso, di opporti al trattamento, di riceverli in un formato leggibile e di revocare il consenso. Basta scrivere a info@labonora.it. Se pensi che i tuoi dati siano trattati in modo scorretto puoi fare reclamo al Garante per la protezione dei dati personali (garanteprivacy.it).</p></section>
<section><h2>Cookie</h2><p>Cookie tecnici: servono al funzionamento del sito e a ricordare la tua scelta sui cookie. Non richiedono il consenso.</p><p>Cookie di statistica e pubblicità (Google): si attivano solo se clicchi «Accetta» nel banner. Puoi cambiare idea quando vuoi con «Preferenze cookie», in fondo a ogni pagina.</p><p>I caratteri tipografici del sito sono serviti dal sito stesso, senza contattare servizi esterni.</p></section>
<p class="note-line">Ultimo aggiornamento: dicembre 2026.</p>
</div></div>''')

# ---------------- DISDETTA (raggiunta solo dal link nell'email di conferma) ----------------
PAGES["disdici.html"] = (head("Disdici la prenotazione · La Bonora", "Disdici la tua prenotazione a La Bonora.", "disdici.html"), f'''<header class="top"><div class="wrap">
<a class="logo" href="index.html">La Bonora<small>Laboratorio di Cibi e Alcolici</small></a></div></header>
<main class="wrap dis">
<p class="kick wine">La tua prenotazione</p>
<h1 class="d" id="dis-t">Un attimo…</h1>
<p class="lead" id="dis-p">Sto cercando la tua prenotazione.</p>
<div class="dis-box" id="dis-box" hidden></div>
<div class="btns" id="dis-btns" hidden><button class="btn fill" type="button" id="dis-ok">Sì, disdici</button><a class="btn" href="index.html">No, ci vediamo</a></div>
<p class="dis-help">Per cambiare giorno, orario o numero di persone scrivici su <a href="{WA}">WhatsApp {WA_TXT}</a> o chiama lo <a href="{TEL}">{TEL_TXT}</a>.</p>
</main>''')

# link della scheda "Link utili" dello staff: (icona, nome, cosa serve, indirizzo). Senza indirizzo il pulsante resta spento.
LINK_UTILI = [
    ("📝", "Spese", "Modulo Google per caricare una spesa", "https://forms.gle/815oT8VD1MoverPn9"),
    ("🕐", "Turni", "Modulo Google per segnare i turni", "https://forms.gle/CnPdvxax7qXCtMus6"),
    ("📅", "Prenotazioni staff", "Chi ha prenotato, giorno per giorno", "tab:p"),
]
def links_utili():
    out = []
    for ico, nome, desc, url in LINK_UTILI:
        body = f'<span class="ico" aria-hidden="true">{ico}</span><span><b>{nome}</b>' + (f'<small>{desc}</small>' if desc else '') + '</span>'
        if url.startswith("tab:"):  # apre una scheda di questa stessa pagina
            out.append(f'<li><button type="button" class="st-lnk" data-goto="{url[4:]}">{body}<span class="go" aria-hidden="true">→</span></button></li>'); continue
        out.append(f'<li><a class="st-lnk" href="{url}" target="_blank" rel="noopener">{body}<span class="go" aria-hidden="true">↗</span></a></li>' if url
                   else f'<li><span class="st-lnk off">{body}<small class="go">link in arrivo</small></span></li>')
    return "".join(out)

# ---------------- STAFF (non collegata dal sito) ----------------
PAGES["staff.html"] = (head("Prenotazioni · Staff La Bonora", "Area riservata allo staff.", "staff.html"), '''<main class="staff">
<header class="st-top"><div class="wrap st-bar"><span class="brand">La Bonora</span><span class="sub">prenotazioni</span><button type="button" id="st-logout" hidden>Esci</button></div></header>
<section class="wrap st-login" id="st-login" hidden>
<h1>Area staff</h1><p>Inserisci il codice staff per vedere le prenotazioni.</p>
<form id="st-login-form"><input type="password" id="st-pin" inputmode="numeric" autocomplete="current-password" aria-label="Codice staff" placeholder="Codice">
<label class="rem"><input type="checkbox" id="st-remember" checked> Ricorda su questo dispositivo</label>
<button class="btn fill" type="submit">Entra</button><p class="err" id="st-pin-err" hidden>Codice non valido.</p></form>
</section>
<section class="wrap" id="st-app" hidden>
<div class="st-tabs" role="tablist" aria-label="Sezioni"><button type="button" role="tab" id="st-tab-p" aria-selected="true" data-tab="p">Prenotazioni</button><button type="button" role="tab" id="st-tab-r" aria-selected="false" data-tab="r">Rubrica clienti</button><button type="button" role="tab" id="st-tab-l" aria-selected="false" data-tab="l">Link utili</button></div>
<div id="st-pren">
<div class="st-addrow"><button type="button" class="btn fill" id="st-add">+ Aggiungi prenotazione</button></div>
<div id="st-views" class="st-views" role="group" aria-label="Cosa vuoi vedere"><button type="button" data-v="stasera">Stasera</button><button type="button" data-v="domani">Domani</button><button type="button" data-v="sett">Questa settimana</button><button type="button" data-v="prossima">Prossima settimana</button><button type="button" data-v="prossime">Tutte le prossime</button></div>
<div class="st-nav"><h1 id="st-day"></h1><div class="st-step" id="st-step"><button type="button" id="st-prev">←</button><input type="date" id="st-date" aria-label="Scegli la data"><button type="button" id="st-next">→</button></div></div>
<div class="st-sum" id="st-sum"></div>
<p class="st-later" id="st-later"></p>
<div id="st-filter" role="group" aria-label="Filtra"><button type="button" data-f="tutte">Tutte</button><button type="button" data-f="pending">In attesa</button><button type="button" data-f="ok">Accettate</button><button type="button" data-f="no">Rifiutate</button><button type="button" data-f="annul">Disdette</button></div>
<ol id="st-list"></ol>
</div>
<div id="st-rub" hidden>
<div class="st-search"><input type="search" id="st-q" placeholder="Cerca per nome, telefono o email" aria-label="Cerca cliente" autocomplete="off"></div>
<div id="st-rfilter" class="st-rfilter" role="group" aria-label="Filtra rubrica"><button type="button" data-rf="tutti" aria-pressed="true">Tutti</button><button type="button" data-rf="compleanni" aria-pressed="false">Compleanni nei prossimi 30 giorni</button><button type="button" data-rf="mkt" aria-pressed="false">Con consenso messaggi</button><button type="button" data-rf="abituali" aria-pressed="false">Clienti abituali</button></div>
<p class="st-rcount" id="st-rcount"></p>
<ul id="st-rlist" class="st-rlist"></ul>
</div>
<div id="st-link" hidden>
<ul class="st-links">''' + links_utili() + '''</ul>
</div>
<dialog id="st-dlg" class="st-dlg" aria-labelledby="st-dlg-t">
<form id="st-dlg-form" method="dialog" novalidate>
<h2 id="st-dlg-t">Nuova prenotazione</h2>
<div class="st-fg">
<label class="full">Nome<input id="f-nome" autocomplete="off" required placeholder="Nome e cognome"></label>
<label>Telefono<input id="f-tel" type="tel" inputmode="tel" autocomplete="off" placeholder="facoltativo"></label>
<label>Email<input id="f-email" type="email" autocomplete="off" placeholder="facoltativa"></label>
<label>Data<input id="f-data" type="date" required></label>
<label>Ora<input id="f-ora" type="time" step="900" required></label>
<label>Persone<input id="f-pers" type="number" min="1" max="60" inputmode="numeric" required></label>
<label>Momento<select id="f-mom"><option value="aperitivo">Aperitivo</option><option value="cena">Cena</option><option value="dopocena">Dopocena</option><option value="tutto" selected>Serata intera</option></select></label>
<label>Dove<select id="f-dove"><option value="indifferente" selected>Dentro o fuori</option><option value="dentro">Dentro</option><option value="fuori">Fuori, patio</option></select></label>
<label id="f-stato-w" hidden>Stato<select id="f-stato"><option>In attesa</option><option>Accettata</option><option>Rifiutata</option><option>Annullata</option></select></label>
<label class="full">Note<textarea id="f-note" rows="2" placeholder="Tavolo, allergie, compleanno…"></textarea></label>
<label class="full chk" id="f-avvisa-w" hidden><input type="checkbox" id="f-avvisa"> Avvisa il cliente via email della modifica</label>
</div>
<p class="err" id="f-err" hidden></p>
<div class="st-dlg-act"><button type="button" class="btn" id="f-annulla">Annulla</button><button type="submit" class="btn fill" id="f-salva">Salva</button></div>
</form>
</dialog>
<p class="st-upd" id="st-upd"></p>
</section>
</main>''')
