/* La Bonora — comportamenti del sito: menu di navigazione, "aperto ora", menu da dati, prenotazione. */
(function () {
  "use strict";
  /* Lingua della pagina: it, en, zh. I testi dell'interfaccia sono qui; quelli delle pagine li scrive il build. */
  var LANG = (document.documentElement.lang || "it").slice(0, 2);
  var LL = {
    it: { close: "Chiudi", menu: "Menu", tel: "Telefono: ", mail: "Email: ", copied: " · copiato", openNow: "Aperti ora, fino alle 02:00", openAt: "Apriamo alle 18:00", openAt12: "Apriamo alle 12:00", openAtX: "Apriamo alle ", openUntil: "Aperti ora, fino alle ", closedToday: "Oggi siamo chiusi", closedNow: "Per oggi abbiamo chiuso", eClosed: "Quel giorno siamo chiusi: scegli un'altra data.",
      noMenu: "Menu non disponibile.", firma: "LAB consiglia", allTitle: "Allergeni", locale: "it-IT",
      eName: "Scrivi il tuo nome.", ePhone: "Serve un cellulare valido per confermarti.", eMail: "L'email non sembra corretta.", ePeople: "Indica quante persone (da 1 a 40).",
      eBday: "Scegli sia il giorno sia il mese (o lascia vuoti tutti e due).", ePriv: "Serve il consenso per gestire la prenotazione.",
      mom: { aperitivo: "aperitivo", cena: "cena", dopocena: "dopocena", tutto: "la serata intera" }, dove: { dentro: "dentro", fuori: "fuori nel patio", indifferente: "dentro o fuori" },
      summary: function (n, p, w, t, m, d) { return n + ", " + p + " persone, " + w + " alle " + t + ": " + m + ", " + d + "."; },
      okMail: "Ti abbiamo mandato un'email con il riepilogo e il link per annullare; quando confermiamo il tavolo ne arriva un'altra. Per qualsiasi cosa: WhatsApp 349 506 9530.",
      okPhone: "Ti confermiamo con un messaggio al cellulare che hai indicato. Per qualsiasi cosa: WhatsApp 349 506 9530.",
      demo: "Questa è una demo: la richiesta non è stata inviata. Nel sito definitivo arriva al locale su Telegram con i tasti Accetta e Rifiuta, e a te parte l'email di conferma.",
      sending: "Invio in corso…", fail: "Non siamo riusciti a inviare la richiesta", retry: ". Riprova, oppure scrivici su ", tag: "",
      ckText: "Usiamo cookie tecnici e, solo se accetti, cookie di Google per misurare le visite e la pubblicità.", ckYes: "Accetta", ckNo: "Rifiuta", ckMore: "Privacy e cookie" },
    en: { close: "Close", menu: "Menu", tel: "Phone: ", mail: "Email: ", copied: " · copied", openNow: "Open now, until 2 am", openAt: "We open at 6 pm", openAt12: "We open at 12 noon", openAtX: "We open at ", openUntil: "Open now, until ", closedToday: "We're closed today", closedNow: "We're closed for today", eClosed: "We're closed that day: please pick another date.",
      noMenu: "Menu not available.", firma: "LAB recommends", allTitle: "Allergens", locale: "en-GB",
      eName: "Please enter your name.", ePhone: "We need a valid mobile number to confirm.", eMail: "That email doesn't look right.", ePeople: "How many people? (1 to 40)",
      eBday: "Pick both the day and the month (or leave both empty).", ePriv: "We need your consent to manage the booking.",
      mom: { aperitivo: "aperitivo", cena: "dinner", dopocena: "after dinner", tutto: "the whole evening" }, dove: { dentro: "inside", fuori: "outside on the patio", indifferente: "inside or outside" },
      summary: function (n, p, w, t, m, d) { return n + ", " + p + " people, " + w + " at " + t + ": " + m + ", " + d + "."; },
      okMail: "We've sent you an email with a summary and a link to cancel; you'll get another one when we confirm your table. For anything else: WhatsApp +39 349 506 9530.",
      okPhone: "We'll confirm with a message to the mobile number you gave us. For anything else: WhatsApp +39 349 506 9530.",
      demo: "This is a demo: the request was not sent. On the live site it reaches the team on Telegram, and you receive a confirmation email.",
      sending: "Sending…", fail: "We couldn't send your request", retry: ". Please try again, or message us on ", tag: "[EN] ",
      ckText: "We use technical cookies and, only if you accept, Google cookies to measure visits and advertising.", ckYes: "Accept", ckNo: "Reject", ckMore: "Privacy and cookies" },
    zh: { close: "关闭", menu: "菜单", tel: "电话：", mail: "电子邮箱：", copied: " · 已复制", openNow: "正在营业，至凌晨 2 点", openAt: "18:00 开门", openAt12: "12:00 开门", openAtX: "开门时间：", openUntil: "正在营业，至 ", closedToday: "今天休息", closedNow: "今天已打烊", eClosed: "当天休息，请选择其他日期。",
      noMenu: "菜单暂不可用。", firma: "LAB 推荐", allTitle: "过敏原", locale: "zh-CN",
      eName: "请填写你的姓名。", ePhone: "请填写有效的手机号码，以便确认。", eMail: "电子邮箱格式似乎不正确。", ePeople: "请填写人数（1 至 40）。",
      eBday: "请同时选择日和月（或都不填）。", ePriv: "需要你的同意才能处理订位。",
      mom: { aperitivo: "开胃酒", cena: "晚餐", dopocena: "晚餐后", tutto: "整个晚上" }, dove: { dentro: "室内", fuori: "户外露台", indifferente: "室内或户外" },
      summary: function (n, p, w, t, m, d) { return n + "，" + p + " 人，" + w + " " + t + "：" + m + "，" + d + "。"; },
      okMail: "我们已给你发送一封邮件，包含预订摘要和取消链接；确认座位后你会再收到一封邮件。如有其他问题：WhatsApp +39 349 506 9530。",
      okPhone: "我们会发短信到你填写的手机号码进行确认。如有其他问题：WhatsApp +39 349 506 9530。",
      demo: "这是演示版：请求并未发送。正式网站上，请求会通过 Telegram 发送给店家，你也会收到确认邮件。",
      sending: "发送中……", fail: "请求发送失败", retry: "。请重试，或通过以下方式联系我们：", tag: "[中文] ",
      ckText: "我们使用必要的技术性 Cookie；仅在你同意后，才会使用 Google Cookie 统计访问量和广告效果。", ckYes: "同意", ckNo: "拒绝", ckMore: "隐私与 Cookie" }
  };
  var L = LL[LANG] || LL.it;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* Navigazione su telefono */
  var btn = $(".menu-btn"), nav = $(".nav");
  if (btn && nav) {
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.textContent = open ? L.close : L.menu;
    });
  }


  /* Anteprima: dentro un riquadro (anteprima di Claude) i link tel: e mailto: non sono affidabili.
     Lì mostriamo il numero o l'indirizzo e lo copiamo; sul sito vero i link funzionano normalmente. */
  var framed = false; try { framed = window.self !== window.top; } catch (e) { framed = true; }
  if (framed) {
    var toast = document.createElement("div");
    toast.className = "toast"; toast.setAttribute("role", "status"); toast.hidden = true;
    document.body.appendChild(toast);
    var timer;
    document.addEventListener("click", function (ev) {
      var a = ev.target.closest && ev.target.closest('a[href^="tel:"],a[href^="mailto:"]');
      if (!a) return;
      ev.preventDefault();
      var isTel = a.getAttribute("href").indexOf("tel:") === 0;
      var val = isTel ? "06 8837 6508" : a.getAttribute("href").slice(7);
      var msg = (isTel ? L.tel : L.mail) + val;
      var show = function (extra) { toast.textContent = msg + extra; toast.hidden = false; clearTimeout(timer); timer = setTimeout(function () { toast.hidden = true; }, 3500); };
      try { navigator.clipboard.writeText(val).then(function () { show(L.copied); }, function () { show(""); }); } catch (e) { show(""); }
    });
  }

  /* Aperto ora? Lun–Gio 18:00–02:00, Ven–Dom 12:00–02:00, ora di Roma */
  function romeNow() {
    try {
      var o = {};
      new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Rome", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false })
        .formatToParts(new Date()).forEach(function (p) { o[p.type] = p.value; });
      return { day: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(o.weekday), h: (+o.hour % 24) + (+o.minute) / 60 };
    } catch (e) { var d = new Date(); return { day: d.getDay(), h: d.getHours() + d.getMinutes() / 60 }; }
  }
  var weekend = function (day) { return day === 5 || day === 6 || day === 0; }; // venerdì, sabato, domenica
  /* giorni con orari speciali (feste): [apertura, chiusura] in ore, 26 = le 02 della notte dopo; null = chiuso.
     Le stesse date sono scritte in pages.py (FESTE) per il riquadro "Orari delle feste". */
  var FESTE = { "2026-12-24": [12, 17.5], "2026-12-25": null, "2026-12-26": [18, 26], "2026-12-31": null, "2027-01-01": [18, 26], "2027-01-02": [12, 26] };
  function orario(isoDay) { // isoDay "aaaa-mm-gg"
    if (Object.prototype.hasOwnProperty.call(FESTE, isoDay)) return FESTE[isoDay];
    return [weekend(new Date(isoDay + "T12:00:00").getDay()) ? 12 : 18, 26];
  }
  function romeDay(offset) {
    var d = new Date(Date.now() + (offset || 0) * 864e5);
    try { return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit" }).format(d); }
    catch (e) { return d.toISOString().slice(0, 10); }
  }
  function hhmm(h) { return Math.floor(h) + ":" + (h % 1 ? "30" : "00"); }
  $$("[data-open-now]").forEach(function (el) {
    var n = romeNow(), oggi = orario(romeDay(0)), ieri = orario(romeDay(-1));
    var open = (oggi && n.h >= oggi[0] && n.h < oggi[1]) || (ieri && ieri[1] > 24 && n.h < ieri[1] - 24);
    var dot = document.createElement("span");
    dot.className = "dot-open" + (open ? " on" : "");
    dot.setAttribute("aria-hidden", "true");
    var chiude = open ? (oggi && n.h >= oggi[0] ? oggi[1] : ieri[1]) : 0;
    el.textContent = open ? (chiude >= 26 ? L.openNow : L.openUntil + hhmm(chiude))
      : !oggi ? L.closedToday : n.h < oggi[0] ? L.openAtX + hhmm(oggi[0]) : L.closedNow;
    el.prepend(dot);
  });
  /* il riquadro delle feste sparisce da solo dopo l'ultima data */
  $$("[data-fino]").forEach(function (el) { if (romeDay(0) >= el.getAttribute("data-fino")) el.remove(); });

  /* Menu */
  var M = window.BONORA_MENU;
  /* cartella delle immagini, valida anche per le pagine in /en/ e /zh/ */
  var IMG = (function () { var sc = document.querySelector('script[src*="assets/site.js"]'); return sc ? sc.src.replace(/assets\/site\.js.*$/, "img/") : "img/"; })();
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function price(p) { return p == null ? "—" : "€ " + p; }
  function item(v) {
    var meta = [];
    if (v.all === "verifica") meta.push("<span>allergeni in verifica</span>");
    else if (v.all) meta.push('<span title="' + L.allTitle + '">' + esc(v.all) + "</span>");
    return '<div class="item"><div class="item-head"><span class="item-name">' + esc(v.nome) +
      (v.firma ? '<span class="sr"> · ' + L.firma + "</span>" : "") + '</span><span class="item-dots' + (v.firma ? " has-stamp" : "") + '" aria-hidden="true">' + (v.firma ? '<img class="stamp" src="' + IMG + 'lab-consiglia.png" alt="" title="' + L.firma + '" width="44">' : "") + "</span>" + '<span class="item-price">' + price(v.prezzo) + "</span></div>" +
      (v.desc ? '<p class="item-desc">' + esc(v.desc) + "</p>" : "") +
      (meta.length ? '<div class="item-meta">' + meta.join("") + "</div>" : "") + "</div>";
  }
  function section(s, letter) {
    return '<section class="menu-sec" aria-labelledby="m-' + s.id + '"><p class="kick wine">' + esc(s.sottotitolo) +
      '</p><h3 id="m-' + s.id + '">' + esc(s.titolo) + "</h3>" + (s.nota ? '<p class="menu-nota">' + esc(s.nota) + "</p>" : "") + s.voci.map(item).join("") + "</section>";
  }
  /* divide le sezioni in colonne consecutive, bilanciando il numero di voci e mantenendo l'ordine */
  function columns(secs, n) {
    var w = secs.map(function (s) { return s.voci.length + 3; });
    var total = w.reduce(function (a, b) { return a + b; }, 0), cols = [[]], acc = 0;
    secs.forEach(function (s, i) {
      var left = n - cols.length;
      if (cols[cols.length - 1].length && left > 0 && acc + w[i] / 2 > total * cols.length / n) cols.push([]);
      cols[cols.length - 1].push(section(s, String.fromCharCode(65 + i)));
      acc += w[i];
    });
    return cols.map(function (c) { return '<div class="menu-col">' + c.join("") + "</div>"; }).join("");
  }
  function render(el) {
    if (!M) { el.innerHTML = '<p class="note-line">' + L.noMenu + '</p>'; return; }
    var key = el.getAttribute("data-menu"), n = +(el.getAttribute("data-cols") || 3), secs;
    if (key.indexOf("sala:") === 0) { var sala = key.slice(5); secs = M.sezioni.filter(function (s) { return s.sale.indexOf(sala) >= 0; }); }
    else secs = M.sezioni.filter(function (s) { return s.carta === key; });
    el.className = "menu-grid" + (n === 2 ? " two" : "");
    el.innerHTML = columns(secs, n);
  }
  $$("[data-menu]").forEach(render);
  $$("[data-allergens]").forEach(function (el) {
    if (!M) return;
    el.innerHTML = Object.keys(M.allergeni).map(function (k) { return "<div><b>" + k + "</b>" + esc(M.allergeni[k]) + "</div>"; }).join("");
  });
  $$("[data-menu-date]").forEach(function (el) { if (M) el.textContent = M.aggiornato; });

  /* Schede Cucina / Dopocena sulla pagina Menu (#cucina, #dopocena) */
  var tabs = $$("[role=tab]");
  function showTab(id) {
    tabs.forEach(function (t) {
      var on = t.getAttribute("aria-controls") === id;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      var panel = document.getElementById(t.getAttribute("aria-controls"));
      if (panel) panel.hidden = !on;
    });
  }
  if (tabs.length) {
    tabs.forEach(function (t) {
      t.addEventListener("click", function () {
        var id = t.getAttribute("aria-controls"); showTab(id);
        try { history.replaceState(null, "", "#" + id); } catch (e) {}
      });
    });
    var start = (location.hash || "").slice(1);
    showTab(document.getElementById(start) && start.indexOf("p-") === 0 ? start : tabs[0].getAttribute("aria-controls"));
    window.addEventListener("hashchange", function () { var h = location.hash.slice(1); if (document.getElementById(h) && h.indexOf("p-") === 0) showTab(h); });
  }


  /* Banner cookie: Google Tag Manager parte con il consenso negato; qui il cliente sceglie */
  (function () {
    var KEY = "bonora-consent";
    var get = function () { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
    var set = function (v) { try { localStorage.setItem(KEY, v); } catch (e) {} };
    var apply = function (yes) {
      if (typeof window.gtag === "function") window.gtag("consent", "update", { ad_storage: yes ? "granted" : "denied", ad_user_data: yes ? "granted" : "denied", ad_personalization: yes ? "granted" : "denied", analytics_storage: yes ? "granted" : "denied" });
    };
    var box;
    function open() {
      if (box) { box.hidden = false; return; }
      box = document.createElement("div");
      box.className = "cookie"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", L.ckMore);
      box.innerHTML = '<p>' + L.ckText + ' <a href="privacy.html">' + L.ckMore + '</a></p><div class="cookie-btns"><button type="button" class="btn" data-ck="no">' + L.ckNo + '</button><button type="button" class="btn fill" data-ck="si">' + L.ckYes + "</button></div>";
      document.body.appendChild(box);
      box.addEventListener("click", function (e) {
        var b = e.target.closest("[data-ck]"); if (!b) return;
        var yes = b.getAttribute("data-ck") === "si"; set(yes ? "si" : "no"); apply(yes); box.hidden = true;
      });
    }
    if (!window.google_tag_manager && !window.dataLayer) return; // anteprima senza GTM: niente banner
    if (!get()) open();
    $$("[data-cookie-prefs]").forEach(function (b) { b.addEventListener("click", open); });
  })();

  /* Movimento: gli elementi sotto la piega entrano mentre si scorre (niente se l'utente riduce le animazioni) */
  var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!calm && "IntersectionObserver" in window) {
    var sel = ".sec-head, .soul, .split > *, .gallery > .photo, .strip > .photo, .feature-list > div, .menu-sec, .facts > div, .band, .others > a, .motto-big, .place, .info-list, .wave";
    var vh = window.innerHeight;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    var watch = function (root) {
      $$(sel, root).forEach(function (el) {
        if (el.classList.contains("rv") || el.getBoundingClientRect().top < vh * 0.9) return;
        var sib = el.parentNode ? Array.prototype.indexOf.call(el.parentNode.children, el) : 0;
        el.style.setProperty("--d", Math.min(sib, 5) * 70 + "ms");
        el.classList.add("rv"); io.observe(el);
      });
    };
    watch(document);
    /* il menu viene disegnato dopo: osserva anche le sezioni nuove */
    $$("[data-menu]").forEach(function (m) { watch(m); });
    $$("[role=tab]").forEach(function (t) { t.addEventListener("click", function () { setTimeout(function () { $$(".rv:not(.in)").forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("in"); }); }, 30); }); });
  }

  /* Prenotazione */
  var form = $("#booking");
  if (form) {
    var day = $("#b-day"), time = $("#b-time");
    var today = new Date(); var iso = function (d) { return d.toISOString().slice(0, 10); };
    if (day) { day.min = iso(today); day.value = iso(today); }
    /* orari prenotabili: dalle 18, o dalle 12 venerdì, sabato e domenica */
    function fillTimes() {
      if (!time) return;
      var keep = time.value || "21:00", o = orario(day && day.value ? day.value : romeDay(0));
      time.innerHTML = "";
      setErr("b-day", o ? "" : L.eClosed);
      if (!o) { time.disabled = true; return; }
      time.disabled = false;
      var last = Math.min(23.5, o[1] - 0.5); // ultimo orario prenotabile: mezz'ora prima della chiusura, al massimo le 23:30
      for (var h = o[0]; h <= last; h += 0.5) { var op = document.createElement("option"); op.value = op.textContent = hhmm(h); time.appendChild(op); }
      time.value = keep;
      if (!time.value) time.value = "21:00";
      if (!time.value) time.value = time.options[time.options.length - 1].value;
    }
    fillTimes();
    if (day) day.addEventListener("change", fillTimes);
    /* compleanno: due menu, giorno e mese (su iPhone il tastierino numerico non ha la barra) */
    var bd = $("#b-bday-d"), bm = $("#b-bday-m");
    if (bd && bm) {
      for (var g = 1; g <= 31; g++) { var og = document.createElement("option"); og.value = og.textContent = g; bd.appendChild(og); }
      for (var m = 1; m <= 12; m++) {
        var om = document.createElement("option"); om.value = m;
        try { om.textContent = new Date(2000, m - 1, 1).toLocaleDateString(L.locale, { month: "long" }); } catch (e) { om.textContent = m; }
        bm.appendChild(om);
      }
    }
    function bdayVal() { return bd && bd.value && bm && bm.value ? ("0" + bd.value).slice(-2) + "/" + ("0" + bm.value).slice(-2) : ""; }
    function bdayOk() {
      if (!bd || !bm) return true;
      if (!bd.value && !bm.value) return true;
      if (!bd.value || !bm.value) return false;
      return +bd.value <= [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][bm.value - 1];
    }
    var pre = (location.hash || "").slice(1);
    var preset = form.querySelector('input[name=momento][value="' + pre + '"]');
    if (preset) preset.checked = true;

    function setErr(id, msg) { var e = document.getElementById(id + "-err"); if (e) { e.textContent = msg || ""; e.hidden = !msg; } }
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var ok = true, v = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ""; };
      var checks = [
        ["b-name", v("b-name").length >= 2, L.eName],
        ["b-phone", /^[+\d][\d\s.-]{7,}$/.test(v("b-phone")), L.ePhone],
        ["b-email", !v("b-email") || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v("b-email")), L.eMail],
        ["b-day", !!orario(v("b-day") || romeDay(0)), L.eClosed],
        ["b-people", +v("b-people") >= 1 && +v("b-people") <= 40, L.ePeople],
        ["b-bday", bdayOk(), L.eBday],
        ["b-privacy", $("#b-privacy").checked, L.ePriv]
      ];
      checks.forEach(function (c) { setErr(c[0], c[1] ? "" : c[2]); if (!c[1]) ok = false; });
      if (!ok) { var first = checks.filter(function (c) { return !c[1]; })[0]; var f = document.getElementById(first[0]) || document.getElementById(first[0] + "-d"); if (f) f.focus(); return; }
      var mom = (form.querySelector("input[name=momento]:checked") || {}).value || "tutto";
      var dove = (form.querySelector("input[name=dove]:checked") || {}).value || "indifferente";
      var nm = L.mom, nd = L.dove;
      var d = day && day.value ? new Date(day.value + "T12:00:00") : null;
      var when = d ? d.toLocaleDateString(L.locale, { weekday: "long", day: "numeric", month: "long" }) : "";
      var summary = L.summary(v("b-name"), v("b-people"), when, time ? time.value : "", nm[mom], nd[dove]);
      var hasMail = !!v("b-email");
      var finish = function (live) {
        $("#done-text").textContent = summary;
        $("#done-note").textContent = live
          ? (hasMail ? L.okMail : L.okPhone)
          : L.demo;
        form.hidden = true; $("#done").hidden = false; $("#done").focus();
      };
      var API = window.BONORA_API;
      if (!API) { finish(false); return; }
      var send = form.querySelector("button[type=submit]"), label = send.textContent, fail = $("#send-err");
      send.disabled = true; send.textContent = L.sending; if (fail) fail.hidden = true;
      var payload = {
        action: "book", nome: v("b-name"), telefono: v("b-phone"), email: v("b-email"), persone: +v("b-people"),
        data: day ? day.value : "", ora: time ? time.value : "", momento: mom, dove: dove, note: (L.tag + v("b-notes")).trim(),
        compleanno: bdayVal(), privacy: $("#b-privacy").checked, mkt: !!($("#b-mkt") && $("#b-mkt").checked), hp: v("b-hp")
      };
      fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload) })
        .then(function (r) { return r.json(); })
        .then(function (res) {
          if (res && res.ok) { if (window.dataLayer) window.dataLayer.push({ event: "prenotazione_inviata", momento: mom, persone: +payload.persone, lingua: LANG }); if (typeof window.gtag === "function") window.gtag("event", "prenotazione_inviata", { momento: mom, persone: +payload.persone, lingua: LANG });
            form.reset(); if (day) day.value = iso(today); finish(true); }
          else throw new Error((res && res.error) || "errore");
        })
        .catch(function (err) {
          if (fail) { fail.innerHTML = L.fail + (err && err.message && err.message !== "errore" && err.message.indexOf("fetch") < 0 ? " (" + err.message + ")" : "") + L.retry + "<a href=\"https://wa.me/393495069530\">WhatsApp</a>."; fail.hidden = false; }
        })
        .then(function () { send.disabled = false; send.textContent = label; });
    });
    var again = $("#done-again");
    if (again) again.addEventListener("click", function () { $("#done").hidden = true; form.hidden = false; });
  }
})();
