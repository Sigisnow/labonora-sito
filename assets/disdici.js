/* La Bonora — disdetta della prenotazione dal link nell'email di conferma. */
(function () {
  "use strict";
  var $ = function (s) { return document.getElementById(s); };
  var API = window.BONORA_API, q = new URLSearchParams(location.search), id = q.get("id"), k = q.get("k");
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function show(t, p, box) { $("dis-t").textContent = t; $("dis-p").textContent = p; $("dis-box").hidden = !box; if (box) $("dis-box").innerHTML = box; }
  function fail() { $("dis-btns").hidden = true; show("Qualcosa non va", "Non riusciamo a leggere la prenotazione. Riprova tra poco oppure scrivici.", ""); }
  var MSG = {
    link: ["Link non valido", "Questo link non corrisponde a nessuna prenotazione. Usa il link che trovi nella nostra email, senza modificarlo."],
    passata: ["La serata è già passata", "Non si può più disdire questa prenotazione online."],
    rifiutata: ["Niente da disdire", "Questa richiesta non era stata confermata, quindi non c'è un tavolo da liberare."]
  };
  function err(code) { var m = MSG[code]; if (!m) return fail(); $("dis-btns").hidden = true; show(m[0], m[1], ""); }

  if (!API) { // anteprima senza servizio
    id = id || "12"; k = k || "demo";
    API = null;
  }
  if (!id || !k) return err("link");

  function riepilogo(b) { return "<b>" + esc(b.quando) + " alle " + esc(b.ora) + "</b><br>" + esc(b.persone) + (b.persone == 1 ? " persona" : " persone") + " · prenotazione n. " + esc(id); }

  function load() {
    if (!API) return Promise.resolve({ ok: true, nome: "Giulia", quando: "Sabato 5 dicembre", ora: "21:00", persone: 4, stato: "Accettata", passata: false });
    return fetch(API + "?action=booking&id=" + encodeURIComponent(id) + "&k=" + encodeURIComponent(k)).then(function (r) { return r.json(); });
  }
  load().then(function (b) {
    if (!b.ok) return err(b.error);
    var box = riepilogo(b);
    if (b.stato === "Annullata") return show("Già annullata", "Questa prenotazione risulta già annullata. Grazie, " + b.nome + ".", box);
    if (b.stato === "Rifiutata") return err("rifiutata");
    if (b.passata) return err("passata");
    var att = b.stato === "In attesa";
    if (att) $("dis-ok").textContent = "Sì, annulla";
    show(att ? "Vuoi annullare la richiesta, " + b.nome + "?" : "Vuoi disdire, " + b.nome + "?",
      att ? "Non te l'abbiamo ancora confermata: se annulli adesso, la richiesta si chiude e ti mandiamo un'email." : "Se confermi, il tavolo torna libero e ti mandiamo un'email di conferma.", box);
    $("dis-btns").hidden = false;
    $("dis-ok").addEventListener("click", function () {
      var bt = $("dis-ok"); bt.disabled = true; bt.textContent = "Un attimo…";
      var go = !API ? Promise.resolve({ ok: true }) :
        fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "cancel", id: +id, k: k }) }).then(function (r) { return r.json(); });
      go.then(function (r) {
        if (!r.ok) return err(r.error);
        $("dis-btns").hidden = true;
        show(att ? "Richiesta annullata" : "Prenotazione disdetta", "Grazie per avercelo fatto sapere, " + b.nome + ". Ti aspettiamo un'altra volta.", box);
        $("dis-btns").outerHTML = '<div class="btns"><a class="btn fill" href="prenota.html">Prenota un\'altra data</a></div>';
      }).catch(function () { bt.disabled = false; bt.textContent = att ? "Sì, annulla" : "Sì, disdici"; fail(); });
    });
  }).catch(fail);
})();
