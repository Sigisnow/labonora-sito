/* La Bonora — agenda prenotazioni per lo staff.
   Legge dal servizio Google (window.BONORA_API) con il codice staff. Senza servizio mostra dati di esempio. */
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var API = window.BONORA_API, DEMO = !API;
  var GIORNI = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
  var MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
  var MOM = { aperitivo: "Aperitivo", cena: "Cena", dopocena: "Dopocena", tutto: "Serata intera" };
  var DOVE = { dentro: "Dentro", fuori: "Fuori, patio", indifferente: "Dentro o fuori" };
  var CLS = { "In attesa": "pending", "Accettata": "ok", "Rifiutata": "no", "Annullata": "annul" };
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
                set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
                del: function (k) { try { localStorage.removeItem(k); } catch (e) {} } };

  /* vista: "giorno" (una serata), "settimana" (lun–dom), "prossime" (da stasera a 60 giorni) */
  var pin = store.get("bonora-pin") || "", view = "giorno", day = null, filter = "tutte", data = [], timer = null, seq = 0;

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function iso(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function parse(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2], 12); }
  function shift(s, n) { var d = parse(s); d.setDate(d.getDate() + n); return iso(d); }
  function monday(s) { var d = parse(s); return shift(s, -((d.getDay() + 6) % 7)); }
  function romeNow() {
    var o = {}; new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hour12: false })
      .formatToParts(new Date()).forEach(function (p) { o[p.type] = p.value; });
    return { date: o.year + "-" + o.month + "-" + o.day, hour: +o.hour % 24 };
  }
  /* alle 01:00 si lavora ancora sulla serata di ieri */
  function tonight() { var n = romeNow(); return n.hour < 5 ? shift(n.date, -1) : n.date; }
  function label(s) { var d = parse(s); return GIORNI[d.getDay()] + " " + d.getDate() + " " + MESI[d.getMonth()]; }
  function short(s) { var d = parse(s); return d.getDate() + " " + MESI[d.getMonth()].slice(0, 3); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function telTxt(t) { var m = /^\+39(\d{3})(\d{3})(\d+)$/.exec(t); return m ? m[1] + " " + m[2] + " " + m[3] : t; }
  function dayName(s) { var t = tonight(); return s === t ? "Stasera" : s === shift(t, 1) ? "Domani" : s === shift(t, -1) ? "Ieri" : ""; }

  function range() {
    if (view === "giorno") return { from: day, to: day, fetchTo: shift(day, 30) };
    if (view === "settimana") { var m = monday(day); return { from: m, to: shift(m, 6), fetchTo: shift(m, 6) }; }
    return { from: tonight(), to: shift(tonight(), 60), fetchTo: shift(tonight(), 60) };
  }

  function show(id) { ["#st-login", "#st-app"].forEach(function (x) { $(x).hidden = x !== id; }); $("#st-logout").hidden = id !== "#st-app" || DEMO; }

  function demoData() {
    var t = tonight(), b = [], n = 40;
    var people = [["Giulia Ferri", 4, "aperitivo", "fuori", "19:30"], ["Marco Rinaldi", 2, "cena", "dentro", "20:30"], ["Sara Conti", 6, "cena", "indifferente", "21:00"],
      ["Luca Bianchi", 12, "tutto", "dentro", "21:30"], ["Andrea Russo", 3, "dopocena", "fuori", "22:30"], ["Elisa Marino", 2, "cena", "dentro", "21:00"],
      ["Paolo Greco", 5, "aperitivo", "dentro", "19:00"], ["Chiara Gallo", 8, "cena", "fuori", "20:00"]];
    var st = ["Accettata", "Accettata", "In attesa", "Rifiutata", "In attesa", "Annullata", "Accettata", "In attesa"];
    for (var g = 0; g < 12; g++) {
      for (var i = 0; i < (g % 3) + 1 + (g === 0 ? 2 : 0); i++) {
        var p = people[(g + i) % people.length], s = g > 1 && st[(g + i) % st.length] === "Rifiutata" ? "Accettata" : st[(g + i) % st.length];
        b.push({ id: ++n, data: shift(t, g), ora: p[4], nome: p[0], telefono: "+39333" + (1000000 + n * 7919 % 9000000), email: "", persone: p[1], momento: p[2], dove: p[3],
          note: g === 0 && i === 1 ? "Anniversario, tavolo tranquillo" : (g === 0 && i === 2 ? "Una persona celiaca" : ""), stato: s, decisoDa: s === "In attesa" ? "" : s === "Annullata" ? "Cliente" : "Flavio",
          decisoIl: s === "In attesa" ? "" : t + " 17:40", compleanno: g === 0 && i === 2 ? t.slice(8, 10) + "/" + t.slice(5, 7) : "", storico: { richieste: 1 + (i % 3), accettate: i % 3 } });
      }
    }
    return b;
  }

  function load(quiet) {
    var r = range(), my = ++seq;
    if (!quiet) $("#st-list").innerHTML = '<p class="st-empty">Carico…</p>';
    if (DEMO) { data = demoData(); render(); stamp(); return; }
    var url = API + "?action=list&pin=" + encodeURIComponent(pin) + "&from=" + r.from + "&to=" + r.fetchTo + "&t=" + Date.now();
    fetch(url).then(function (res) { return res.json(); }).then(function (res) {
      if (my !== seq) return; // nel frattempo è stata scelta un'altra vista
      if (!res.ok && res.error === "pin") { store.del("bonora-pin"); pin = ""; show("#st-login"); $("#st-pin-err").hidden = false; return; }
      if (!res.ok) throw new Error(res.error);
      data = res.prenotazioni || []; render(); stamp();
    }).catch(function () {
      if (my !== seq) return;
      $("#st-upd").textContent = "Connessione assente: riprovo tra un minuto.";
      if (!quiet) $("#st-list").innerHTML = '<p class="st-empty">Non riesco a leggere le prenotazioni. Controlla la connessione.</p>';
    });
  }
  function stamp() { var d = new Date(); $("#st-upd").textContent = (DEMO ? "Anteprima con prenotazioni di esempio · " : "") + "Aggiornato alle " + ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2) + " · si aggiorna da solo ogni minuto"; }

  function totals(list) {
    var t = { ok: { n: 0, p: 0 }, pending: { n: 0, p: 0 }, no: { n: 0, p: 0 }, annul: { n: 0, p: 0 } };
    list.forEach(function (b) { var k = CLS[b.stato] || "pending"; t[k].n++; t[k].p += +b.persone || 0; });
    return t;
  }

  function render() {
    var r = range(), t0 = tonight();
    var inRange = data.filter(function (b) { return b.data >= r.from && b.data <= r.to; });

    // tasti delle viste
    var w = monday(t0), active = view === "giorno" ? (day === t0 ? "stasera" : day === shift(t0, 1) ? "domani" : "") : view === "settimana" ? (monday(day) === w ? "sett" : monday(day) === shift(w, 7) ? "prossima" : "") : "prossime";
    $$("#st-views button").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-v") === active ? "true" : "false"); });

    // titolo e frecce
    if (view === "giorno") { var dn = dayName(day); $("#st-day").textContent = cap((dn ? dn + ", " : "") + label(day)); }
    else if (view === "settimana") { var m = monday(day); $("#st-day").textContent = (m === w ? "Questa settimana" : m === shift(w, 7) ? "Prossima settimana" : "Settimana") + " · " + short(m) + " – " + short(shift(m, 6)); }
    else $("#st-day").textContent = "Tutte le prossime";
    $("#st-step").hidden = view === "prossime";
    $("#st-prev").setAttribute("aria-label", view === "giorno" ? "Giorno precedente" : "Settimana precedente");
    $("#st-next").setAttribute("aria-label", view === "giorno" ? "Giorno successivo" : "Settimana successiva");
    $("#st-date").value = view === "settimana" ? monday(day) : day;

    // riepilogo
    var t = totals(inRange);
    $("#st-sum").innerHTML =
      '<div class="ok"><b>' + t.ok.p + '</b><span>coperti confermati</span><small>' + t.ok.n + (t.ok.n === 1 ? " tavolo" : " tavoli") + '</small></div>' +
      '<div class="pending"><b>' + t.pending.n + '</b><span>da decidere</span><small>' + t.pending.p + ' persone</small></div>' +
      '<div class="no"><b>' + t.no.n + '</b><span>rifiutate</span><small>' + t.no.p + ' persone</small></div>' +
      '<div class="annul"><b>' + t.annul.n + '</b><span>disdette</span><small>' + t.annul.p + ' persone</small></div>';

    // richieste in attesa nei giorni dopo (solo nella vista giorno)
    var later = view === "giorno" ? data.filter(function (b) { return b.data > day && b.stato === "In attesa"; }) : [];
    $("#st-later").innerHTML = later.length ? "Ci sono anche <b>" + later.length + "</b> " + (later.length === 1 ? "richiesta" : "richieste") + " da decidere nei prossimi giorni: " +
      later.slice(0, 6).map(function (b) { return '<button type="button" data-go="' + b.data + '">' + esc(label(b.data)) + ", " + esc(b.ora) + "</button>"; }).join(" ") : "";

    $$("#st-filter button").forEach(function (bt) { bt.setAttribute("aria-pressed", bt.getAttribute("data-f") === filter ? "true" : "false"); });
    var shown = inRange.filter(function (b) { return filter === "tutte" || CLS[b.stato] === filter; });

    if (!shown.length) { $("#st-list").innerHTML = '<p class="st-empty">' + (inRange.length ? "Nessuna prenotazione con questo filtro." : view === "giorno" ? "Nessuna prenotazione per questa serata." : "Nessuna prenotazione in questo periodo.") + "</p>"; return; }
    if (view === "giorno") { $("#st-list").innerHTML = '<ol class="st-cards">' + shown.map(card).join("") + "</ol>"; return; }

    // settimana o prossime: divise per giorno
    var days = {}; shown.forEach(function (b) { (days[b.data] = days[b.data] || []).push(b); });
    $("#st-list").innerHTML = Object.keys(days).sort().map(function (d) {
      var all = inRange.filter(function (b) { return b.data === d; }), tt = totals(all), dn = dayName(d);
      return '<section class="st-dayblock"><h2><button type="button" data-go="' + d + '">' + esc(cap((dn ? dn + ", " : "") + label(d))) + '</button>' +
        '<span><b class="c-ok">' + tt.ok.p + ' confermati</b>' + (tt.pending.n ? ' · <b class="c-pe">' + tt.pending.n + ' da decidere</b>' : "") + (tt.annul.n ? ' · <b class="c-an">' + tt.annul.n + (tt.annul.n === 1 ? ' disdetta' : ' disdette') + '</b>' : "") + "</span></h2>" +
        '<ol class="st-cards">' + days[d].map(card).join("") + "</ol></section>";
    }).join("");
  }

  function card(b) {
    var cls = CLS[b.stato] || "pending", wa = String(b.telefono).replace(/\D/g, "");
    var bday = b.compleanno && b.compleanno === b.data.slice(8, 10) + "/" + b.data.slice(5, 7);
    var visits = b.storico && b.storico.accettate > 1 ? '<span class="st-chip">' + b.storico.accettate + "ª volta da noi</span>" : (b.storico && b.storico.richieste <= 1 ? '<span class="st-chip">prima volta</span>' : "");
    var who = b.stato === "In attesa" ? "da decidere su Telegram" : b.stato === "Annullata" ? "disdetta" + (b.decisoDa === "Cliente" ? " dal cliente" : b.decisoDa ? " da " + esc(b.decisoDa) : "") + (b.decisoIl ? " alle " + esc(String(b.decisoIl).slice(11, 16)) : "") : (b.stato === "Accettata" ? "accettata" : "rifiutata") + (b.decisoDa ? " da " + esc(b.decisoDa) : "") + (b.decisoIl ? " alle " + esc(String(b.decisoIl).slice(11, 16)) : "");
    return '<li class="st-card ' + cls + '">' +
      '<div class="st-time">' + esc(b.ora) + '<small>' + esc(b.persone) + ' pers.</small></div>' +
      '<div class="st-body"><div class="st-head"><h3>' + esc(b.nome) + '</h3><span class="st-state">' + esc(b.stato) + '</span></div>' +
      '<p class="st-what">' + esc(MOM[b.momento] || b.momento) + " · " + esc(DOVE[b.dove] || b.dove) + "</p>" +
      (b.note ? '<p class="st-note">' + esc(b.note) + "</p>" : "") +
      '<div class="st-meta">' + (bday ? '<span class="st-chip bday">compie gli anni oggi</span>' : "") + visits +
      (b.telefono ? '<a href="tel:' + esc(b.telefono) + '">' + esc(telTxt(b.telefono)) + '</a><a href="https://wa.me/' + wa + '" target="_blank" rel="noopener">WhatsApp</a>' : '<span class="st-chip">senza telefono</span>') +
      '<button type="button" class="st-edit" data-edit="' + esc(b.id) + '">Modifica</button>' +
      '<span class="st-who">#' + esc(b.id) + " · " + who + "</span></div></div></li>";
  }

  function set(v, d) { view = v; if (d) day = d; render(); load(); }
  function start() {
    show("#st-app"); view = "giorno"; day = tonight(); render(); load();
    clearInterval(timer); timer = setInterval(refresh, 60000);
  }

  $("#st-login-form").addEventListener("submit", function (e) {
    e.preventDefault(); pin = $("#st-pin").value.trim(); if (!pin) return;
    if ($("#st-remember").checked) store.set("bonora-pin", pin);
    $("#st-pin-err").hidden = true; start();
  });
  $("#st-logout").addEventListener("click", function () { store.del("bonora-pin"); pin = ""; clients = null; clearInterval(timer); show("#st-login"); });
  $("#st-views").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    var t = tonight(), v = b.getAttribute("data-v");
    if (v === "stasera") set("giorno", t);
    else if (v === "domani") set("giorno", shift(t, 1));
    else if (v === "sett") set("settimana", t);
    else if (v === "prossima") set("settimana", shift(monday(t), 7));
    else set("prossime");
  });
  $("#st-prev").addEventListener("click", function () { set(view, shift(day, view === "giorno" ? -1 : -7)); });
  $("#st-next").addEventListener("click", function () { set(view, shift(day, view === "giorno" ? 1 : 7)); });
  $("#st-date").addEventListener("change", function () { if (this.value) set(view === "prossime" ? "giorno" : view, this.value); });
  $("#st-filter").addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; filter = b.getAttribute("data-f"); render(); });
  document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("button[data-go]"); if (!b) return; set("giorno", b.getAttribute("data-go")); window.scrollTo(0, 0); });
  /* aggiorna la scheda che si sta guardando: prenotazioni o rubrica */
  function refresh() { if (!$("#st-rub").hidden) loadClients(true); else if (!$("#st-pren").hidden) load(true); }
  document.addEventListener("visibilitychange", function () { if (!document.hidden && day && (pin || DEMO)) refresh(); });



  /* ---------- Aggiungi / modifica prenotazione ---------- */
  var dlg = $("#st-dlg"), editing = null;
  function fv(id) { return $("#" + id).value.trim(); }
  function openDlg(b) {
    editing = b || null;
    $("#st-dlg-t").textContent = b ? "Modifica prenotazione #" + b.id : "Nuova prenotazione";
    $("#f-nome").value = b ? b.nome : ""; $("#f-tel").value = b ? b.telefono : ""; $("#f-email").value = b ? b.email : "";
    $("#f-data").value = b ? b.data : (day || tonight()); $("#f-ora").value = b ? b.ora : "20:30"; $("#f-pers").value = b ? b.persone : "";
    $("#f-mom").value = b ? b.momento : "tutto"; $("#f-dove").value = b ? b.dove : "indifferente"; $("#f-note").value = b ? b.note : "";
    $("#f-stato").value = b ? b.stato : "Accettata"; $("#f-stato-w").hidden = !b; $("#f-avvisa-w").hidden = !b; $("#f-avvisa").checked = false;
    $("#f-err").hidden = true; $("#f-salva").disabled = false; $("#f-salva").textContent = "Salva";
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    setTimeout(function () { $(b ? "#f-nome" : "#f-nome").focus(); }, 30);
  }
  function closeDlg() { if (dlg.close) dlg.close(); else dlg.removeAttribute("open"); }
  function formErr(t) { var e = $("#f-err"); e.textContent = t; e.hidden = false; $("#f-salva").disabled = false; $("#f-salva").textContent = "Salva"; }
  $("#st-add").addEventListener("click", function () { openDlg(null); });
  $("#f-annulla").addEventListener("click", closeDlg);
  $("#st-list").addEventListener("click", function (e) {
    var bt = e.target.closest("button[data-edit]"); if (!bt) return;
    var id = +bt.getAttribute("data-edit"), b = data.filter(function (x) { return +x.id === id; })[0]; if (b) openDlg(b);
  });
  $("#f-email").addEventListener("input", function () { if (editing) $("#f-avvisa").checked = !!this.value.trim() && editing.stato === "Accettata"; });
  $("#st-dlg-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var p = { pin: pin, nome: fv("f-nome"), telefono: fv("f-tel"), email: fv("f-email"), data: fv("f-data"), ora: fv("f-ora"), persone: fv("f-pers"),
              momento: $("#f-mom").value, dove: $("#f-dove").value, note: fv("f-note") };
    if (p.nome.length < 2) return formErr("Scrivi il nome.");
    if (!p.data) return formErr("Scegli la data.");
    if (!p.ora) return formErr("Scegli l'ora.");
    if (!(+p.persone >= 1)) return formErr("Quante persone?");
    if (editing) { p.action = "staff_edit"; p.id = editing.id; p.stato = $("#f-stato").value; p.avvisa = $("#f-avvisa").checked && !!p.email; } else p.action = "staff_add";
    $("#f-salva").disabled = true; $("#f-salva").textContent = "Salvo…";
    if (DEMO) {
      if (editing) { Object.keys(p).forEach(function (k) { if (k !== "pin" && k !== "action") editing[k] = k === "persone" ? +p[k] : p[k]; }); }
      else data.push({ id: 900 + data.length, data: p.data, ora: p.ora, nome: p.nome, telefono: p.telefono, email: p.email, persone: +p.persone, momento: p.momento, dove: p.dove, note: p.note, stato: "Accettata", decisoDa: "Staff", decisoIl: tonight() + " 12:00" });
      data.sort(function (a, b) { return (a.data + a.ora).localeCompare(b.data + b.ora); });
      closeDlg(); render(); return;
    }
    fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(p) })
      .then(function (r) { return r.json(); }).then(function (res) {
        if (!res.ok && res.error === "pin") { closeDlg(); store.del("bonora-pin"); pin = ""; show("#st-login"); $("#st-pin-err").hidden = false; return; }
        if (!res.ok) return formErr(res.error || "Non sono riuscito a salvare.");
        closeDlg();
        if (!editing && p.data !== day && view === "giorno") set("giorno", p.data); else load();
      }).catch(function () { formErr("Connessione assente: non è stato salvato. Riprova."); });
  });

  /* ---------- Rubrica clienti ---------- */
  var clients = null, rq = "", rf = "tutti";
  function demoClients() {
    var t = tonight(), dd = function (n) { var d = shift(t, n); return d.slice(8, 10) + "/" + d.slice(5, 7); };
    return [
      { telefono: "+393331112233", nome: "Giulia Ferri", email: "giulia@example.com", compleanno: dd(4), marketing: true, primo: "2026-11-14", ultimaRichiesta: t, ultimaVisita: t, richieste: 3, accettate: 3, rifiutate: 0 },
      { telefono: "+393401234567", nome: "Marco Rinaldi", email: "", compleanno: "", marketing: false, primo: "2026-11-20", ultimaRichiesta: t, ultimaVisita: t, richieste: 1, accettate: 1, rifiutate: 0 },
      { telefono: "+393387654321", nome: "Sara Conti", email: "sara@example.com", compleanno: dd(0), marketing: true, primo: "2026-11-12", ultimaRichiesta: t, ultimaVisita: "2026-11-28", richieste: 5, accettate: 3, rifiutate: 1, disdette: 1 },
      { telefono: "+393209988776", nome: "Luca Bianchi", email: "", compleanno: "02/05", marketing: false, primo: "2026-11-25", ultimaRichiesta: t, ultimaVisita: "", richieste: 1, accettate: 0, rifiutate: 1 },
      { telefono: "+393475551234", nome: "Andrea Russo", email: "andrea@example.com", compleanno: dd(21), marketing: true, primo: "2026-11-30", ultimaRichiesta: t, ultimaVisita: "", richieste: 1, accettate: 0, rifiutate: 0 }
    ];
  }
  /* giorni che mancano al prossimo compleanno (gg/mm), oppure null */
  function daysToBday(c) {
    var m = /^(\d{2})\/(\d{2})$/.exec(c.compleanno || ""); if (!m) return null;
    var t = parse(tonight()), y = t.getFullYear(), d = new Date(y, +m[2] - 1, +m[1], 12);
    if (d < t) d = new Date(y + 1, +m[2] - 1, +m[1], 12);
    return Math.round((d - t) / 86400000);
  }
  function loadClients(quiet) {
    if (clients) renderClients(); else $("#st-rlist").innerHTML = '<li class="st-empty">Carico…</li>';
    if (DEMO) { clients = demoClients(); renderClients(); return; }
    fetch(API + "?action=clients&pin=" + encodeURIComponent(pin) + "&t=" + Date.now()).then(function (r) { return r.json(); }).then(function (res) {
      if (!res.ok && res.error === "pin") { store.del("bonora-pin"); pin = ""; show("#st-login"); $("#st-pin-err").hidden = false; return; }
      if (!res.ok) throw new Error(res.error);
      if (!res.clienti) { $("#st-rlist").innerHTML = '<li class="st-empty">La rubrica si attiva dopo l\'aggiornamento dello script Google.</li>'; return; }
      clients = res.clienti; renderClients(); stamp();
    }).catch(function () { if (!quiet || !clients) $("#st-rlist").innerHTML = '<li class="st-empty">Non riesco a leggere la rubrica. Controlla la connessione.</li>'; });
  }
  function renderClients() {
    var q = rq.toLowerCase().replace(/\s+/g, ""), list = clients.filter(function (c) {
      if (q && (c.nome + c.telefono + c.email).toLowerCase().replace(/\s+/g, "").indexOf(q) < 0) return false;
      if (rf === "mkt") return c.marketing;
      if (rf === "abituali") return c.accettate >= 2;
      if (rf === "compleanni") { var n = daysToBday(c); return n !== null && n <= 30; }
      return true;
    });
    if (rf === "compleanni") list.sort(function (a, b) { return daysToBday(a) - daysToBday(b); });
    $$("#st-rfilter button").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-rf") === rf ? "true" : "false"); });
    $("#st-rcount").textContent = list.length + (list.length === 1 ? " cliente" : " clienti") + (list.length !== clients.length ? " su " + clients.length : "");
    $("#st-rlist").innerHTML = list.length ? list.map(function (c) {
      var n = daysToBday(c), wa = String(c.telefono).replace(/\D/g, "");
      var bd = c.compleanno ? '<span class="st-chip' + (n !== null && n <= 7 ? " bday" : "") + '">🎂 ' + esc(c.compleanno) + (n === 0 ? " · oggi!" : n !== null && n <= 30 ? " · tra " + n + (n === 1 ? " giorno" : " giorni") : "") + "</span>" : "";
      var last = c.ultimaVisita ? "ultima visita " + esc(label(c.ultimaVisita)) : (c.ultimaRichiesta ? "ultima richiesta " + esc(label(c.ultimaRichiesta)) : "");
      return '<li class="st-client"><div class="st-cmain"><h3>' + esc(c.nome) + "</h3>" +
        '<p class="st-cmeta">' + (c.accettate ? c.accettate + (c.accettate === 1 ? " visita" : " visite") : "nessuna visita confermata") + (c.disdette ? " · " + c.disdette + (c.disdette === 1 ? " disdetta" : " disdette") : "") + (last ? " · " + last : "") + "</p>" +
        '<div class="st-meta">' + bd + (c.marketing ? '<span class="st-chip ok">consenso messaggi</span>' : "") + "</div></div>" +
        '<div class="st-cact"><a href="tel:' + esc(c.telefono) + '">' + esc(telTxt(c.telefono)) + '</a><a href="https://wa.me/' + wa + '" target="_blank" rel="noopener">WhatsApp</a>' +
        (c.email ? '<a href="mailto:' + esc(c.email) + '">' + esc(c.email) + "</a>" : "") + "</div></li>";
    }).join("") : '<li class="st-empty">' + (clients.length ? "Nessun cliente con questi criteri." : "La rubrica è ancora vuota: si riempie da sola con le prenotazioni.") + "</li>";
  }
  function tab(which) {
    $$(".st-tabs [role=tab]").forEach(function (b) { b.setAttribute("aria-selected", b.getAttribute("data-tab") === which ? "true" : "false"); });
    $("#st-pren").hidden = which !== "p"; $("#st-rub").hidden = which !== "r"; $("#st-link").hidden = which !== "l";
    store.set("bonora-tab", which);
    if (which === "r") loadClients(); else if (which === "p") load(true);
  }
  $(".st-links").addEventListener("click", function (e) { var b = e.target.closest("[data-goto]"); if (b) { tab(b.getAttribute("data-goto")); window.scrollTo(0, 0); } });
  $(".st-tabs").addEventListener("click", function (e) { var b = e.target.closest("[data-tab]"); if (b) tab(b.getAttribute("data-tab")); });
  $("#st-q").addEventListener("input", function () { rq = this.value; if (clients) renderClients(); });
  $("#st-rfilter").addEventListener("click", function (e) { var b = e.target.closest("[data-rf]"); if (!b) return; rf = b.getAttribute("data-rf"); if (clients) renderClients(); });

  if (DEMO || pin) { start(); if (store.get("bonora-tab") === "r") tab("r"); } else show("#st-login");
})();
