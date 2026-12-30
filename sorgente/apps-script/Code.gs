/**
 * La Bonora — prenotazioni, avvisi Telegram, anagrafica clienti.
 *
 * Vive dentro il foglio Google "La Bonora · Prenotazioni" (Estensioni > Apps Script).
 * Proprietà dello script (Impostazioni progetto > Proprietà script):
 *   TELEGRAM_TOKEN   il token del bot, dato da @BotFather
 *   STAFF_PIN        il codice per la dashboard e per collegare Telegram (almeno 6 cifre)
 * Dopo un aggiornamento dello script conviene rieseguire setup(): non tocca i dati, aggiorna intestazioni e colori.
 * Se nel foglio Clienti ci sono doppioni (stesso cellulare su più righe), eseguire unisciDoppioni().
 * Da eseguire a mano, una volta:
 *   1. setup()            crea i fogli, i colori e le chiavi interne
 *   2. (Distribuisci > Nuova distribuzione > App web, esegui come Me, accesso Chiunque)
 *   3. collegaTelegram()  dice a Telegram dove mandare i tasti Accetta / Rifiuta
 */

var TZ = "Europe/Rome";
var FOGLIO_P = "Prenotazioni", FOGLIO_C = "Clienti";
var COL_P = ["ID", "Ricevuta", "Data", "Ora", "Nome", "Telefono", "Email", "Persone", "Momento", "Dove", "Note", "Stato", "Deciso da", "Deciso il", "Compleanno", "Marketing", "Fonte", "Telegram"];
var COL_C = ["Telefono", "Nome", "Email", "Compleanno", "Marketing", "Consenso il", "Primo contatto", "Ultima richiesta", "Ultima visita", "Richieste", "Accettate", "Rifiutate", "Disdette"];
var STATO = { attesa: "In attesa", ok: "Accettata", no: "Rifiutata", annul: "Annullata" };
var SITO = "https://www.labonora.it";
var LOCALE = { nome: "La Bonora", indirizzo: "Largo Appio Claudio 344/348, Roma", tel: "06 8837 6508", waTxt: "349 506 9530", email: "info@labonora.it" };
var MOMENTI = { aperitivo: "Aperitivo", cena: "Cena", dopocena: "Dopocena", tutto: "Serata intera" };
var DOVE = { dentro: "dentro", fuori: "fuori nel patio", indifferente: "dentro o fuori" };
var GIORNI = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
var MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];

/* ---------------- impostazione ---------------- */

function setup() {
  var p = props(), book = SpreadsheetApp.getActiveSpreadsheet();
  p.setProperty("SHEET_ID", book.getId());
  if (!p.getProperty("WEBHOOK_SECRET")) p.setProperty("WEBHOOK_SECRET", Utilities.getUuid().replace(/-/g, ""));
  if (!p.getProperty("STAFF_PIN")) p.setProperty("STAFF_PIN", String(Math.floor(100000 + Math.random() * 900000)));
  if (!p.getProperty("ULTIMO_ID")) p.setProperty("ULTIMO_ID", "0");

  var sp = foglio(book, FOGLIO_P, COL_P), sc = foglio(book, FOGLIO_C, COL_C);
  // tutto testo, tranne le persone e i contatori: così telefoni e date non vengono "corretti" da Fogli
  sp.getRange("A:Q").setNumberFormat("@"); sp.getRange("H:H").setNumberFormat("0");
  sc.getRange("A:I").setNumberFormat("@"); sc.getRange("J:M").setNumberFormat("0");
  [70, 120, 90, 55, 160, 130, 190, 70, 100, 110, 220, 95, 90, 120, 85, 80, 60, 120].forEach(function (w, i) { sp.setColumnWidth(i + 1, w); });

  // righe colorate per stato: gialla in attesa, verde accettata, rossa rifiutata, grigia disdetta
  var r = sp.getRange("A2:R"), col = "$L2";
  sp.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied("=" + col + "=\"" + STATO.attesa + "\"").setBackground("#FBF1CF").setRanges([r]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied("=" + col + "=\"" + STATO.ok + "\"").setBackground("#DCEFE2").setRanges([r]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied("=" + col + "=\"" + STATO.no + "\"").setBackground("#F6D9D6").setRanges([r]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied("=" + col + "=\"" + STATO.annul + "\"").setBackground("#E4E2DE").setFontColor("#77736C").setStrikethrough(true).setRanges([r]).build()
  ]);
  var vuoto = book.getSheetByName("Foglio1") || book.getSheetByName("Sheet1");
  if (vuoto && vuoto.getLastRow() === 0 && book.getSheets().length > 2) book.deleteSheet(vuoto);
  Logger.log("Fatto. Codice staff (STAFF_PIN): " + p.getProperty("STAFF_PIN"));
}

function collegaTelegram() {
  var url = prop("WEBAPP_URL") || ScriptApp.getService().getUrl();
  if (!url || !/\/exec$/.test(url)) throw new Error("Prima distribuisci come App web, poi copia l'URL che finisce con /exec nella proprietà WEBAPP_URL.");
  if (!prop("TELEGRAM_TOKEN")) throw new Error("Manca la proprietà TELEGRAM_TOKEN.");
  var res = tg("setWebhook", { url: url + "?tg=" + prop("WEBHOOK_SECRET"), allowed_updates: ["message", "callback_query"], drop_pending_updates: true });
  Logger.log(JSON.stringify(res));
  Logger.log("Ora scrivete al bot: /collega " + prop("STAFF_PIN"));
}

function foglio(book, nome, cols) {
  var s = book.getSheetByName(nome) || book.insertSheet(nome);
  s.getRange(1, 1, 1, cols.length).setValues([cols]).setFontWeight("bold").setBackground("#1E3A2B").setFontColor("#EEE8DD");
  s.setFrozenRows(1);
  return s;
}

/* ---------------- ingresso: sito e Telegram ---------------- */

function doPost(e) {
  if (e && e.parameter && e.parameter.tg) {
    // risposta HtmlService: Telegram riceve un 200 diretto (con ContentService riceverebbe un rinvio)
    try { if (e.parameter.tg === prop("WEBHOOK_SECRET")) telegram(JSON.parse(e.postData.contents)); } catch (err) { console.error(err); }
    return HtmlService.createHtmlOutput("ok");
  }
  try {
    var d = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    if (d.action === "book") return json(prenota(d));
    if (d.action === "cancel") return json(disdici(d.id, d.k));
    if (d.action === "staff_add") return json(staffAggiungi(d));
    if (d.action === "staff_edit") return json(staffModifica(d));
    return json({ ok: false, error: "Richiesta non valida." });
  } catch (err) {
    console.error(err);
    return json({ ok: false, error: "Errore del server." });
  }
}

function doGet(e) {
  var q = (e && e.parameter) || {};
  if (q.action === "list") {
    if (!pinOk(q.pin)) return json({ ok: false, error: "pin" });
    return json({ ok: true, oggi: serata(), prenotazioni: elenco(q.from, q.to) });
  }
  if (q.action === "clients") {
    if (!pinOk(q.pin)) return json({ ok: false, error: "pin" });
    return json({ ok: true, clienti: rubrica() });
  }
  if (q.action === "booking") return json(perCliente(q.id, q.k));
  return json({ ok: true, servizio: "La Bonora prenotazioni" });
}

function json(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/* ---------------- nuova prenotazione dal sito ---------------- */

function prenota(d) {
  if (d.hp) return { ok: true, id: 0 }; // campo trappola compilato: è un robot, facciamo finta di niente
  var nome = pulisci(d.nome, 60), tel = normTel(d.telefono), email = pulisci(d.email, 120).toLowerCase();
  var persone = parseInt(d.persone, 10), data = String(d.data || ""), ora = String(d.ora || "");
  var errori = [];
  if (nome.length < 2) errori.push("nome");
  if (!/^\+\d{8,15}$/.test(tel)) errori.push("telefono");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errori.push("email");
  if (!(persone >= 1 && persone <= 40)) errori.push("persone");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data) || data < serataData(new Date()) || data > piuGiorni(serataData(new Date()), 366)) errori.push("data");
  if (!/^\d{1,2}:\d{2}$/.test(ora)) errori.push("ora");
  if (d.privacy !== true) errori.push("privacy");
  if (errori.length) return { ok: false, error: "Controlla: " + errori.join(", ") + "." };

  var cache = CacheService.getScriptCache(), k = "rl:" + tel, n = +(cache.get(k) || 0);
  if (n >= 4) return { ok: false, error: "Troppe richieste ravvicinate: scrivici su WhatsApp." };
  cache.put(k, String(n + 1), 900);

  var b = {
    nome: nome, telefono: tel, email: email, persone: persone, data: data, ora: ora,
    momento: MOMENTI[d.momento] ? d.momento : "tutto", dove: DOVE[d.dove] ? d.dove : "indifferente",
    note: pulisci(d.note, 500), compleanno: compleanno(d.compleanno), marketing: d.mkt === true, fonte: "sito", stato: STATO.attesa, decisoDa: "", decisoIl: ""
  };

  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  var visite;
  try {
    var p = props(); b.id = +(p.getProperty("ULTIMO_ID") || 0) + 1; p.setProperty("ULTIMO_ID", String(b.id));
    b.ricevuta = adesso();
    var sp = libro().getSheetByName(FOGLIO_P);
    var riga = [String(b.id), b.ricevuta, b.data, b.ora, b.nome, "'" + b.telefono, b.email, b.persone, b.momento, b.dove, b.note, STATO.attesa, "", "", b.compleanno, b.marketing ? "Sì" : "No", b.fonte, ""];
    sp.appendRow(riga);
    visite = cliente(b);
  } finally { lock.releaseLock(); }

  try { avvisa(b, visite); } catch (err) { console.error("Telegram: " + err); }
  try { mailRicevuta(b); } catch (err) { console.error("Email: " + err); }
  return { ok: true, id: b.id };
}

/* aggiorna o crea il cliente; restituisce quante richieste ha fatto prima di questa */
function cliente(b) {
  var sc = libro().getSheetByName(FOGLIO_C);
  var r = rigaCliente(sc, b.telefono);
  var oggi = adesso().slice(0, 10);
  if (!r) {
    sc.appendRow(["'" + b.telefono, b.nome, b.email, b.compleanno, b.marketing ? "Sì" : "No", b.marketing ? oggi : "", oggi, b.data, "", 1, 0, 0, 0]);
    return 0;
  }
  var v = sc.getRange(r, 1, 1, COL_C.length).getValues()[0];
  v[0] = "'" + b.telefono;
  var prima = +v[9] || 0;
  v[1] = b.nome;
  if (b.email) v[2] = b.email;
  if (b.compleanno) v[3] = b.compleanno;
  if (b.marketing && v[4] !== "Sì") { v[4] = "Sì"; v[5] = oggi; } // un consenso si aggiunge, non si toglie per una casella lasciata vuota
  if (b.data > String(v[7])) v[7] = b.data;
  v[9] = prima + 1;
  sc.getRange(r, 1, 1, COL_C.length).setValues([v]);
  return prima;
}

/* ---------------- staff: aggiungere e modificare prenotazioni (telefonate, di persona) ---------------- */

/* campi comuni validati: restituisce {b, errori} */
function campiStaff(d, richiediTel) {
  var errori = [], tel = String(d.telefono || "").trim() ? normTel(d.telefono) : "", email = pulisci(d.email, 120).toLowerCase();
  var b = { nome: pulisci(d.nome, 60), telefono: tel, email: email, persone: parseInt(d.persone, 10), data: String(d.data || ""), ora: String(d.ora || ""),
    momento: MOMENTI[d.momento] ? d.momento : "tutto", dove: DOVE[d.dove] ? d.dove : "indifferente", note: pulisci(d.note, 500) };
  if (b.nome.length < 2) errori.push("nome");
  if (tel && !/^\+\d{8,15}$/.test(tel)) errori.push("telefono");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errori.push("email");
  if (!(b.persone >= 1 && b.persone <= 60)) errori.push("persone");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(b.data)) errori.push("data");
  if (!/^\d{1,2}:\d{2}$/.test(b.ora)) errori.push("ora");
  else b.ora = ("0" + b.ora).slice(-5);
  return { b: b, errori: errori };
}

/* nuova prenotazione inserita dallo staff: nasce già Accettata, senza richiedere conferma */
function staffAggiungi(d) {
  if (!pinOk(d.pin)) return { ok: false, error: "pin" };
  var c = campiStaff(d), b = c.b;
  if (c.errori.length) return { ok: false, error: "Controlla: " + c.errori.join(", ") + "." };
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var p = props(); b.id = +(p.getProperty("ULTIMO_ID") || 0) + 1; p.setProperty("ULTIMO_ID", String(b.id));
    b.ricevuta = adesso(); b.stato = STATO.ok; b.decisoDa = "Staff"; b.decisoIl = b.ricevuta;
    b.compleanno = ""; b.marketing = false; b.fonte = "staff";
    libro().getSheetByName(FOGLIO_P).appendRow([String(b.id), b.ricevuta, b.data, b.ora, b.nome, b.telefono ? "'" + b.telefono : "", b.email, b.persone, b.momento, b.dove, b.note, b.stato, b.decisoDa, b.decisoIl, "", "No", b.fonte, ""]);
    if (b.telefono) { cliente(b); contaStato(b.telefono, "", STATO.ok); }
  } finally { lock.releaseLock(); }
  try {
    if (prop("TELEGRAM_TOKEN")) {
      var t = "🟢 <b>Prenotazione aggiunta #" + b.id + "</b> (staff)\n<b>" + esc(b.nome) + "</b>, " + quandoTxt(b.data) + " alle <b>" + b.ora + "</b>, " + b.persone + (b.persone == 1 ? " persona" : " persone") + "." + (b.note ? "\n" + esc(b.note) : "");
      chatList().forEach(function (ch) { tg("sendMessage", { chat_id: ch, text: t, parse_mode: "HTML", disable_web_page_preview: true }); });
    }
  } catch (err) { console.error("Telegram: " + err); }
  return { ok: true, id: b.id };
}

/* modifica di una prenotazione esistente: dati, stato, e (se richiesto) email di avviso al cliente */
function staffModifica(d) {
  if (!pinOk(d.pin)) return { ok: false, error: "pin" };
  var c = campiStaff(d), n = c.b;
  if (c.errori.length) return { ok: false, error: "Controlla: " + c.errori.join(", ") + "." };
  var nuovoStato = d.stato && Object.keys(STATO).some(function (k) { return STATO[k] === d.stato; }) ? d.stato : "";
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  var vecchio, b;
  try {
    var sp = libro().getSheetByName(FOGLIO_P), r = trovaRiga(sp, +d.id);
    if (!r) return { ok: false, error: "Prenotazione non trovata." };
    var riga = sp.getRange(r, 1, 1, COL_P.length).getValues()[0];
    vecchio = daRiga(riga); b = daRiga(riga);
    b.nome = n.nome; b.telefono = n.telefono || b.telefono; b.email = n.email; b.persone = n.persone; b.data = n.data; b.ora = n.ora;
    b.momento = n.momento; b.dove = n.dove; b.note = n.note;
    if (!n.telefono) b.telefono = "";
    if (nuovoStato && nuovoStato !== b.stato) { b.stato = nuovoStato; b.decisoDa = "Staff"; b.decisoIl = adesso(); }
    sp.getRange(r, 3, 1, 10).setValues([[b.data, b.ora, b.nome, b.telefono ? "'" + b.telefono : "", b.email, b.persone, b.momento, b.dove, b.note, b.stato]]);
    sp.getRange(r, 13, 1, 2).setValues([[b.decisoDa, b.decisoIl]]);
    if (b.telefono && b.telefono === vecchio.telefono) {
      var sc = libro().getSheetByName(FOGLIO_C), rc = rigaCliente(sc, b.telefono);
      if (rc) { sc.getRange(rc, 2).setValue(b.nome); if (b.email) sc.getRange(rc, 3).setValue(b.email); }
    }
    if (b.telefono && b.stato !== vecchio.stato) contaStato(b.telefono, vecchio.stato, b.stato);
  } finally { lock.releaseLock(); }
  b.era = vecchio.stato;
  var cambioOrario = vecchio.data !== b.data || vecchio.ora !== b.ora || vecchio.persone !== b.persone;
  try { aggiornaMessaggi(b); } catch (err) { console.error("Telegram: " + err); }
  var mail = false;
  try { if (d.avvisa === true && b.email && b.stato === STATO.ok) { mailModifica(b, vecchio); mail = true; } } catch (err) { console.error("Email: " + err); }
  return { ok: true, id: b.id, mail: mail, cambioOrario: cambioOrario };
}

/* sposta i contatori del cliente quando cambia lo stato (accettate / rifiutate / disdette) */
function contaStato(tel, da, a) {
  var sc = libro().getSheetByName(FOGLIO_C), rc = rigaCliente(sc, tel);
  if (!rc) return;
  var col = function (s) { return s === STATO.ok ? 11 : s === STATO.no ? 12 : s === STATO.annul ? 13 : 0; };
  if (!sc.getRange(1, 13).getValue()) sc.getRange(1, 13).setValue("Disdette");
  if (col(da)) sc.getRange(rc, col(da)).setValue(Math.max((+sc.getRange(rc, col(da)).getValue() || 0) - 1, 0));
  if (col(a)) sc.getRange(rc, col(a)).setValue((+sc.getRange(rc, col(a)).getValue() || 0) + 1);
}

function mailModifica(b, v) {
  var quando = quandoTxt(b.data) + " alle " + b.ora;
  MailApp.sendEmail({ to: b.email, subject: "Prenotazione aggiornata · La Bonora, " + quando, name: "La Bonora", replyTo: LOCALE.email,
    htmlBody: "<p>Ciao " + esc(b.nome.split(" ")[0]) + ",</p><p>abbiamo aggiornato la tua prenotazione: <b>" + quando + "</b>, " + b.persone + (b.persone == 1 ? " persona" : " persone") + ", " + MOMENTI[b.momento].toLowerCase() + ", " + DOVE[b.dove] + ".</p>" +
      "<p>Se qualcosa non va scrivici su WhatsApp al " + LOCALE.waTxt + " o chiama lo " + LOCALE.tel + ".</p>" +
      "<p>Non riesci più a venire? <a href=\"" + linkDisdetta(b) + "\">Disdici la prenotazione</a>.</p>" +
      "<p>A presto,<br>La Bonora · Laboratorio di Cibi e Alcolici<br>" + LOCALE.indirizzo + "<br>WhatsApp " + LOCALE.waTxt + " · Tel. " + LOCALE.tel + "</p>" });
}

/* ---------------- decisione: Accetta / Rifiuta ---------------- */

function decidi(id, stato, chi) {
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  var b;
  try {
    var sp = libro().getSheetByName(FOGLIO_P);
    var f = sp.getRange("A:A").createTextFinder(String(id)).matchEntireCell(true).findNext();
    if (!f) return { ok: false, msg: "Prenotazione non trovata" };
    var r = f.getRow(), v = sp.getRange(r, 1, 1, COL_P.length).getValues()[0];
    b = daRiga(v);
    if (b.stato !== STATO.attesa) return { ok: false, msg: "Già " + b.stato.toLowerCase() + (b.decisoDa ? " da " + b.decisoDa : ""), b: b };
    b.stato = stato; b.decisoDa = chi; b.decisoIl = adesso();
    sp.getRange(r, 12, 1, 3).setValues([[b.stato, b.decisoDa, b.decisoIl]]);
    var sc = libro().getSheetByName(FOGLIO_C);
    var rc = rigaCliente(sc, b.telefono);
    if (rc) {
      if (stato === STATO.ok) { sc.getRange(rc, 11).setValue((+sc.getRange(rc, 11).getValue() || 0) + 1); if (b.data > String(sc.getRange(rc, 9).getValue())) sc.getRange(rc, 9).setValue(b.data); }
      else sc.getRange(rc, 12).setValue((+sc.getRange(rc, 12).getValue() || 0) + 1);
    }
  } finally { lock.releaseLock(); }
  try { mailCliente(b); } catch (err) { console.error("Email: " + err); }
  return { ok: true, b: b };
}

/* subito, appena arriva la richiesta dal sito */
function mailRicevuta(b) {
  if (!b.email) return;
  var quando = quandoTxt(b.data) + " alle " + b.ora;
  MailApp.sendEmail({ to: b.email, subject: "Richiesta ricevuta · La Bonora, " + quando, name: "La Bonora", replyTo: LOCALE.email,
    htmlBody: "<p>Ciao " + esc(b.nome.split(" ")[0]) + ",</p><p>abbiamo ricevuto la tua richiesta: <b>" + quando + "</b>, " + b.persone + (b.persone == 1 ? " persona" : " persone") + ", " + MOMENTI[b.momento].toLowerCase() + ", " + DOVE[b.dove] + ".</p>" +
      "<p>La stiamo guardando: ti scriviamo a breve per confermarti il tavolo.</p>" +
      "<p>Hai cambiato idea? <a href=\"" + linkDisdetta(b) + "\">Annulla la richiesta</a>.</p>" +
      "<p>A presto,<br>La Bonora · Laboratorio di Cibi e Alcolici<br>" + LOCALE.indirizzo + "<br>WhatsApp " + LOCALE.waTxt + " · Tel. " + LOCALE.tel + "</p>" });
}

function mailCliente(b) {
  if (!b.email) return;
  var quando = quandoTxt(b.data) + " alle " + b.ora;
  var firma = "<p>A presto,<br>La Bonora · Laboratorio di Cibi e Alcolici<br>" + LOCALE.indirizzo + "<br>WhatsApp " + LOCALE.waTxt + " · Tel. " + LOCALE.tel + "</p>";
  var ok = b.stato === STATO.ok;
  var oggetto = ok ? "Tavolo confermato · La Bonora, " + quando : "La tua richiesta a La Bonora, " + quando;
  var corpo = ok
    ? "<p>Ciao " + esc(b.nome) + ",</p><p>il tuo tavolo è confermato: <b>" + quando + "</b>, " + b.persone + (b.persone == 1 ? " persona" : " persone") + ", " + MOMENTI[b.momento].toLowerCase() + ", " + DOVE[b.dove] + ".</p><p>Se cambia qualcosa scrivici su WhatsApp al " + LOCALE.waTxt + " o chiama lo " + LOCALE.tel + ".</p>" +
      "<p>Non riesci più a venire? <a href=\"" + linkDisdetta(b) + "\">Disdici la prenotazione</a>: il tavolo torna libero per qualcun altro.</p>"
    : "<p>Ciao " + esc(b.nome) + ",</p><p>ci dispiace: per " + quando + " non abbiamo posto.</p><p>Scrivici su WhatsApp al " + LOCALE.waTxt + ": proviamo a trovarti un altro orario.</p>";
  MailApp.sendEmail({ to: b.email, subject: oggetto, htmlBody: corpo + firma, name: "La Bonora", replyTo: LOCALE.email });
}

/* ---------------- disdetta dal cliente (link nell'email di conferma) ---------------- */

/* firma del link: solo chi ha ricevuto l'email può disdire quella prenotazione */
function chiaveDisdetta(id) {
  var sig = Utilities.computeHmacSha256Signature("disdici:" + id, prop("WEBHOOK_SECRET"));
  return sig.slice(0, 12).map(function (x) { return ("0" + (x & 255).toString(16)).slice(-2); }).join("");
}
function linkDisdetta(b) { return SITO + "/disdici.html?id=" + b.id + "&k=" + chiaveDisdetta(b.id); }
function firmaOk(id, k) { return /^\d+$/.test(String(id || "")) && !!k && String(k) === chiaveDisdetta(+id); }
function passata(b) { return b.data + " " + pad(b.ora) < adesso().slice(0, 10) + " " + pad(adesso().slice(11)); }

function trovaRiga(sp, id) {
  var f = sp.getRange("A:A").createTextFinder(String(id)).matchEntireCell(true).findNext();
  return f ? f.getRow() : 0;
}

/* cosa vede il cliente sulla pagina di disdetta, prima di confermare */
function perCliente(id, k) {
  if (!firmaOk(id, k)) return { ok: false, error: "link" };
  var sp = libro().getSheetByName(FOGLIO_P), r = trovaRiga(sp, +id);
  if (!r) return { ok: false, error: "link" };
  var b = daRiga(sp.getRange(r, 1, 1, COL_P.length).getValues()[0]);
  return { ok: true, nome: b.nome.split(" ")[0], quando: cap(quandoTxt(b.data)), ora: b.ora, persone: b.persone, stato: b.stato, passata: passata(b) };
}

function disdici(id, k) {
  if (!firmaOk(id, k)) return { ok: false, error: "link" };
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  var b;
  try {
    var sp = libro().getSheetByName(FOGLIO_P), r = trovaRiga(sp, +id);
    if (!r) return { ok: false, error: "link" };
    b = daRiga(sp.getRange(r, 1, 1, COL_P.length).getValues()[0]);
    if (b.stato === STATO.annul) return { ok: true, gia: true };
    if (b.stato === STATO.no) return { ok: false, error: "rifiutata" };
    if (passata(b)) return { ok: false, error: "passata" };
    var era = b.stato;
    b.stato = STATO.annul; b.decisoDa = "Cliente"; b.decisoIl = adesso();
    sp.getRange(r, 12, 1, 3).setValues([[b.stato, b.decisoDa, b.decisoIl]]);
    var sc = libro().getSheetByName(FOGLIO_C);
    if (!sc.getRange(1, 13).getValue()) sc.getRange(1, 13).setValue("Disdette");
    var rc = rigaCliente(sc, b.telefono);
    if (rc) {
      sc.getRange(rc, 13).setValue((+sc.getRange(rc, 13).getValue() || 0) + 1);
      if (era === STATO.ok) sc.getRange(rc, 11).setValue(Math.max((+sc.getRange(rc, 11).getValue() || 0) - 1, 0)); // non conta più come visita
    }
  } finally { lock.releaseLock(); }
  b.era = era;
  try { aggiornaMessaggi(b); avvisaDisdetta(b); } catch (err) { console.error("Telegram: " + err); }
  try { mailDisdetta(b); } catch (err) { console.error("Email: " + err); }
  return { ok: true };
}

function avvisaDisdetta(b) {
  if (!prop("TELEGRAM_TOKEN")) return;
  var t = "⚪ <b>Disdetta #" + b.id + "</b>\n<b>" + esc(b.nome) + "</b> " + (b.era === STATO.attesa ? "ha annullato la richiesta (non era ancora decisa): " : "ha disdetto: ") + quandoTxt(b.data) + " alle <b>" + b.ora + "</b>, " + b.persone + (b.persone == 1 ? " persona" : " persone") + ".\n" + (b.era === STATO.attesa ? "Non serve fare niente." : "Il tavolo è di nuovo libero.");
  chatList().forEach(function (c) { tg("sendMessage", { chat_id: c, text: t, parse_mode: "HTML", disable_web_page_preview: true }); });
}

function mailDisdetta(b) {
  if (!b.email) return;
  var quando = quandoTxt(b.data) + " alle " + b.ora;
  MailApp.sendEmail({ to: b.email, subject: (b.era === STATO.attesa ? "Richiesta annullata" : "Prenotazione disdetta") + " · La Bonora, " + quando, name: "La Bonora", replyTo: LOCALE.email,
    htmlBody: "<p>Ciao " + esc(b.nome.split(" ")[0]) + ",</p><p>abbiamo annullato la tua " + (b.era === STATO.attesa ? "richiesta" : "prenotazione") + " di <b>" + quando + "</b>. Grazie per avercelo fatto sapere.</p><p>Quando vuoi tornare, prenoti da <a href=\"" + SITO + "/prenota.html\">labonora.it</a>.</p>" +
      "<p>A presto,<br>La Bonora · Laboratorio di Cibi e Alcolici<br>" + LOCALE.indirizzo + "<br>WhatsApp " + LOCALE.waTxt + " · Tel. " + LOCALE.tel + "</p>" });
}

/* ---------------- Telegram ---------------- */

function avvisa(b, visite) {
  var chats = chatList(); if (!chats.length || !prop("TELEGRAM_TOKEN")) return;
  var ids = [];
  chats.forEach(function (c) {
    var res = tg("sendMessage", { chat_id: c, text: testoTg(b, visite), parse_mode: "HTML", disable_web_page_preview: true, reply_markup: tasti(b) });
    if (res && res.ok) ids.push(c + ":" + res.result.message_id);
  });
  if (ids.length) {
    var sp = libro().getSheetByName(FOGLIO_P);
    var f = sp.getRange("A:A").createTextFinder(String(b.id)).matchEntireCell(true).findNext();
    if (f) sp.getRange(f.getRow(), 18).setValue(ids.join("|"));
  }
}

function telegram(u) {
  var cache = CacheService.getScriptCache();
  if (cache.get("u:" + u.update_id)) return; // stesso aggiornamento già gestito
  cache.put("u:" + u.update_id, "1", 21600);

  if (u.callback_query) {
    var cq = u.callback_query, chat = String(cq.message.chat.id);
    if (chatList().indexOf(chat) < 0) { tg("answerCallbackQuery", { callback_query_id: cq.id, text: "Chat non autorizzata" }); return; }
    var m = /^(a|r):(\d+)$/.exec(cq.data || "");
    if (!m) { tg("answerCallbackQuery", { callback_query_id: cq.id }); return; }
    var chi = [cq.from.first_name, cq.from.last_name].filter(Boolean).join(" ") || "staff";
    var res = decidi(+m[2], m[1] === "a" ? STATO.ok : STATO.no, chi);
    tg("answerCallbackQuery", { callback_query_id: cq.id, text: res.ok ? (res.b.stato === STATO.ok ? "Accettata ✅" : "Rifiutata ❌") : res.msg, show_alert: !res.ok });
    if (res.b) aggiornaMessaggi(res.b);
    return;
  }

  var msg = u.message; if (!msg || !msg.text) return;
  var c = String(msg.chat.id), t = msg.text.trim(), autorizzata = chatList().indexOf(c) >= 0;
  var mc = /^\/collega(?:@\w+)?\s+(\S+)/.exec(t);
  if (mc) {
    var kk = "try:" + c, tent = +(cache.get(kk) || 0);
    if (tent >= 5) { reply(c, "Troppi tentativi, riprova tra un'ora."); return; }
    if (mc[1] === prop("STAFF_PIN")) { var l = chatList(); if (l.indexOf(c) < 0) { l.push(c); props().setProperty("CHATS", JSON.stringify(l)); } reply(c, "✅ Collegato. Da ora le nuove prenotazioni arrivano qui.\n/oggi per vedere quelle di stasera."); }
    else { cache.put(kk, String(tent + 1), 3600); reply(c, "Codice sbagliato."); }
    return;
  }
  if (/^\/oggi/.test(t) && autorizzata) { reply(c, riepilogo(serata())); return; }
  if (/^\/scollega/.test(t) && autorizzata) { props().setProperty("CHATS", JSON.stringify(chatList().filter(function (x) { return x !== c; }))); reply(c, "Scollegato."); return; }
  if (/^\/start/.test(t) || !autorizzata) { reply(c, autorizzata ? "Sei già collegato. /oggi per le prenotazioni di stasera." : "Ciao! Per ricevere le prenotazioni de La Bonora scrivi /collega seguito dal codice staff."); }
}

function aggiornaMessaggi(b) {
  String(b.tg || "").split("|").filter(Boolean).forEach(function (x) {
    var p = x.split(":");
    tg("editMessageText", { chat_id: p[0], message_id: +p[1], text: testoTg(b), parse_mode: "HTML", disable_web_page_preview: true, reply_markup: tasti(b) });
  });
}

function testoTg(b, visite) {
  var pallino = icona(b.stato);
  var titolo = b.stato === STATO.ok ? "Accettata" : b.stato === STATO.no ? "Rifiutata" : b.stato === STATO.annul ? "Disdetta" : "Nuova richiesta";
  var righe = [
    pallino + " <b>" + titolo + " #" + b.id + "</b>",
    "<b>" + esc(b.nome) + "</b> · " + b.persone + (b.persone == 1 ? " persona" : " persone"),
    cap(quandoTxt(b.data)) + " · <b>" + b.ora + "</b>",
    MOMENTI[b.momento] + " · " + DOVE[b.dove],
    "📞 " + b.telefono + (b.email ? "\n✉️ " + esc(b.email) : "")
  ];
  if (b.note) righe.push("📝 " + esc(b.note));
  if (b.compleanno) righe.push("🎂 compleanno " + b.compleanno + (compieQuelGiorno(b) ? " · <b>compie gli anni quel giorno</b>" : ""));
  if (visite) righe.push("👤 ha già prenotato " + visite + (visite == 1 ? " volta" : " volte"));
  if (b.stato === STATO.annul) righe.push("\n⚪ Disdetta dal cliente alle " + String(b.decisoIl).slice(11, 16) + (b.era === STATO.attesa ? " · era ancora in attesa" : " · tavolo libero"));
  else if (b.stato !== STATO.attesa) righe.push("\n" + (b.stato === STATO.ok ? "✅" : "❌") + " " + b.stato + " da " + esc(b.decisoDa) + " alle " + String(b.decisoIl).slice(11, 16) + (b.email ? " · email inviata" : " · nessuna email, scrivigli su WhatsApp"));
  return righe.join("\n");
}

function tasti(b) {
  var nome = b.nome.split(" ")[0], quando = quandoTxt(b.data) + " alle " + b.ora;
  var testo = b.stato === STATO.ok ? "Ciao " + nome + ", ti confermiamo il tavolo per " + b.persone + " " + quando + " a La Bonora. A presto!"
    : b.stato === STATO.annul ? "Ciao " + nome + ", abbiamo ricevuto la tua disdetta per " + quando + ". Ti aspettiamo un'altra volta!"
    : b.stato === STATO.no ? "Ciao " + nome + ", purtroppo " + quando + " siamo al completo. Se vuoi ti proponiamo un altro orario."
    : "Ciao " + nome + ", ti scriviamo da La Bonora per la tua richiesta di " + quando + ".";
  var wa = b.telefono ? [{ text: "💬 WhatsApp al cliente", url: "https://wa.me/" + b.telefono.replace(/\D/g, "") + "?text=" + encodeURIComponent(testo) }] : null; // senza telefono niente tasto WhatsApp
  if (b.stato !== STATO.attesa) return { inline_keyboard: wa ? [wa] : [] };
  var tasto = [[{ text: "✅ Accetta", callback_data: "a:" + b.id }, { text: "❌ Rifiuta", callback_data: "r:" + b.id }]];
  if (wa) tasto.push(wa);
  return { inline_keyboard: tasto };
}

function riepilogo(giorno) {
  var l = elenco(giorno, giorno);
  if (!l.length) return "Nessuna prenotazione per " + quandoTxt(giorno) + ".";
  var tot = function (s) { return l.filter(function (b) { return b.stato === s; }).reduce(function (a, b) { return a + (+b.persone || 0); }, 0); };
  return cap(quandoTxt(giorno)) + ": " + tot(STATO.ok) + " coperti confermati, " + tot(STATO.attesa) + " in attesa\n\n" +
    l.map(function (b) { return icona(b.stato) + " " + b.ora + "  " + b.nome + " · " + b.persone + " · " + MOMENTI[b.momento].toLowerCase(); }).join("\n");
}

function icona(s) { return s === STATO.ok ? "🟢" : s === STATO.no ? "🔴" : s === STATO.annul ? "⚪" : "🟡"; }

function reply(chat, text) { tg("sendMessage", { chat_id: chat, text: text }); }

function tg(metodo, dati) {
  var r = UrlFetchApp.fetch("https://api.telegram.org/bot" + prop("TELEGRAM_TOKEN") + "/" + metodo, { method: "post", contentType: "application/json", payload: JSON.stringify(dati), muteHttpExceptions: true });
  try { return JSON.parse(r.getContentText()); } catch (e) { return null; }
}

function chatList() { try { return (JSON.parse(prop("CHATS") || "[]") || []).map(String); } catch (e) { return []; } }

/* ---------------- lettura per la dashboard ---------------- */

function elenco(da, a) {
  da = /^\d{4}-\d{2}-\d{2}$/.test(da || "") ? da : serata();
  a = /^\d{4}-\d{2}-\d{2}$/.test(a || "") ? a : da;
  var sp = libro().getSheetByName(FOGLIO_P), n = sp.getLastRow();
  if (n < 2) return [];
  var visite = {};
  var sc = libro().getSheetByName(FOGLIO_C), nc = sc.getLastRow();
  if (nc >= 2) sc.getRange(2, 1, nc - 1, 11).getValues().forEach(function (v) {
    var k = chiaveTel(v[0]), o = visite[k] || { richieste: 0, accettate: 0 };
    o.richieste += +v[9] || 0; o.accettate += +v[10] || 0; visite[k] = o;
  });
  return sp.getRange(2, 1, n - 1, COL_P.length).getValues().map(daRiga)
    .filter(function (b) { return b.data >= da && b.data <= a; })
    .map(function (b) { b.storico = visite[chiaveTel(b.telefono)] || null; delete b.tg; return b; })
    .sort(function (x, y) { return (x.data + pad(x.ora)).localeCompare(y.data + pad(y.ora)); });
}

/* rubrica clienti per la dashboard dello staff */
function rubrica() {
  return clientiUniti().sort(function (a, b) { return a.nome.localeCompare(b.nome, "it"); });
}

/* legge il foglio Clienti e unisce le righe con lo stesso cellulare */
function clientiUniti() {
  var sc = libro().getSheetByName(FOGLIO_C), n = sc.getLastRow();
  if (n < 2) return [];
  var per = {}, ordine = [];
  sc.getRange(2, 1, n - 1, COL_C.length).getValues().forEach(function (v) {
    var k = chiaveTel(v[0]); if (!k) return;
    var c = { telefono: mostraTel(v[0]), nome: String(v[1]), email: String(v[2]), compleanno: testo(v[3], "dd/MM"), marketing: v[4] === "Sì" || v[4] === true,
      consensoIl: testo(v[5], "yyyy-MM-dd"), primo: testo(v[6], "yyyy-MM-dd"), ultimaRichiesta: testo(v[7], "yyyy-MM-dd"), ultimaVisita: testo(v[8], "yyyy-MM-dd"),
      richieste: +v[9] || 0, accettate: +v[10] || 0, rifiutate: +v[11] || 0, disdette: +v[12] || 0 };
    var o = per[k];
    if (!o) { per[k] = c; ordine.push(k); return; }
    if (c.ultimaRichiesta >= o.ultimaRichiesta) { if (c.nome) o.nome = c.nome; if (c.email) o.email = c.email; }
    if (!o.email) o.email = c.email;
    if (c.compleanno && !o.compleanno) o.compleanno = c.compleanno;
    if (c.marketing) { o.marketing = true; if (!o.consensoIl || (c.consensoIl && c.consensoIl < o.consensoIl)) o.consensoIl = c.consensoIl; }
    if (c.primo && (!o.primo || c.primo < o.primo)) o.primo = c.primo;
    if (c.ultimaRichiesta > o.ultimaRichiesta) o.ultimaRichiesta = c.ultimaRichiesta;
    if (c.ultimaVisita > o.ultimaVisita) o.ultimaVisita = c.ultimaVisita;
    o.richieste += c.richieste; o.accettate += c.accettate; o.rifiutate += c.rifiutate; o.disdette += c.disdette;
  });
  return ordine.map(function (k) { return per[k]; });
}

/* Da eseguire a mano una volta: riscrive il foglio Clienti con una sola riga per cellulare.
   Prima fa una copia di sicurezza del foglio (scheda "Clienti backup …"). */
function unisciDoppioni() {
  var book = libro(), sc = book.getSheetByName(FOGLIO_C), prima = Math.max(sc.getLastRow() - 1, 0);
  sc.copyTo(book).setName("Clienti backup " + adesso().replace(":", "."));
  var lista = clientiUniti();
  if (prima) sc.getRange(2, 1, prima, COL_C.length).clearContent();
  if (lista.length) sc.getRange(2, 1, lista.length, COL_C.length).setValues(lista.map(function (c) {
    return ["'" + c.telefono, c.nome, c.email, c.compleanno, c.marketing ? "Sì" : "No", c.consensoIl, c.primo, c.ultimaRichiesta, c.ultimaVisita, c.richieste, c.accettate, c.rifiutate, c.disdette];
  }));
  Logger.log("Clienti: da " + prima + " righe a " + lista.length + ".");
}

/* cellulare ridotto alle sole cifre, senza prefisso italiano: "333 123 4567", "+39 3331234567" e "0039…" diventano uguali */
function chiaveTel(t) {
  var d = String(t == null ? "" : t).replace(/\D/g, "");
  if (d.indexOf("0039") === 0) d = d.slice(4);
  else if (d.indexOf("39") === 0 && d.length >= 11) d = d.slice(2);
  return d;
}
function mostraTel(t) {
  var s = String(t == null ? "" : t).replace(/^'/, "").trim(), d = s.replace(/\D/g, "");
  if (!d) return s;
  if (s.charAt(0) === "+") return "+" + d;
  if (d.indexOf("0039") === 0) return "+" + d.slice(2);
  if (d.indexOf("39") === 0 && d.length >= 11) return "+" + d;
  return "+39" + d;
}
function rigaCliente(sc, tel) {
  var n = sc.getLastRow(); if (n < 2) return 0;
  var k = chiaveTel(tel), col = sc.getRange(2, 1, n - 1, 1).getValues();
  for (var i = 0; i < col.length; i++) if (chiaveTel(col[i][0]) === k) return i + 2;
  return 0;
}

function daRiga(v) {
  return { id: +v[0], ricevuta: testo(v[1], "yyyy-MM-dd HH:mm"), data: testo(v[2], "yyyy-MM-dd"), ora: testo(v[3], "HH:mm"), nome: String(v[4]), telefono: mostraTel(v[5]), email: String(v[6]),
    persone: +v[7] || 0, momento: MOMENTI[v[8]] ? String(v[8]) : "tutto", dove: DOVE[v[9]] ? String(v[9]) : "indifferente", note: String(v[10]), stato: String(v[11]) || STATO.attesa,
    decisoDa: String(v[12]), decisoIl: testo(v[13], "yyyy-MM-dd HH:mm"), compleanno: String(v[14]), marketing: v[15] === "Sì", fonte: String(v[16]), tg: String(v[17]) };
}

/* ---------------- utilità ---------------- */

function props() { return PropertiesService.getScriptProperties(); }
function prop(k) { return props().getProperty(k) || ""; }
function libro() { return SpreadsheetApp.openById(prop("SHEET_ID")); }
function adesso() { return Utilities.formatDate(new Date(), TZ, "yyyy-MM-dd HH:mm"); }
/* la "serata" va dalle 5 del mattino alle 5 del giorno dopo: alle 01:00 è ancora la serata di ieri */
function serataData(d) { return Utilities.formatDate(new Date(d.getTime() - 5 * 3600 * 1000), TZ, "yyyy-MM-dd"); }
function serata() { return serataData(new Date()); }
function piuGiorni(iso, n) { var p = iso.split("-"); var d = new Date(+p[0], +p[1] - 1, +p[2] + n, 12); return Utilities.formatDate(d, TZ, "yyyy-MM-dd"); }
function quandoTxt(iso) { var p = String(iso).split("-"); var d = new Date(+p[0], +p[1] - 1, +p[2], 12); return GIORNI[d.getDay()] + " " + (+p[2]) + " " + MESI[+p[1] - 1]; }
function testo(v, f) { return v instanceof Date ? Utilities.formatDate(v, TZ, f) : String(v); }
function pad(o) { return ("0" + o).slice(-5); }
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
function pulisci(s, max) { return String(s == null ? "" : s).replace(/[\u0000-\u001f]+/g, " ").replace(/^[=+\-@]+/, "").trim().slice(0, max); }
function normTel(t) {
  var s = String(t || "").replace(/[^\d+]/g, "");
  if (s.indexOf("00") === 0) s = "+" + s.slice(2);
  if (s.charAt(0) !== "+") s = (/^[03]\d{5,10}$/.test(s) ? "+39" : "+") + s;
  return s;
}
function compleanno(s) {
  var m = /^(\d{1,2})[\/.\-](\d{1,2})$/.exec(String(s || "").trim());
  if (!m || +m[1] < 1 || +m[1] > 31 || +m[2] < 1 || +m[2] > 12) return "";
  return ("0" + m[1]).slice(-2) + "/" + ("0" + m[2]).slice(-2);
}
function compieQuelGiorno(b) { return b.compleanno && b.compleanno === b.data.slice(8, 10) + "/" + b.data.slice(5, 7); }
function pinOk(pin) {
  var c = CacheService.getScriptCache(), fall = +(c.get("pinfail") || 0);
  if (fall >= 30) return false; // troppi tentativi sbagliati: si blocca per 10 minuti
  var ok = !!pin && String(pin) === prop("STAFF_PIN");
  if (!ok) c.put("pinfail", String(fall + 1), 600);
  return ok;
}
