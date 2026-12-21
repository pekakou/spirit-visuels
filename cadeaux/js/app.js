/* SPIRIT Cadeaux : interface bénéficiaire et administrateur (prototype).
   Tout le texte dynamique passe par textContent : aucune injection HTML possible. */
(function () {
  var S = window.Store;
  var app = document.getElementById("app");
  var LOGO_CLAIR = "assets/logo-clair.svg";
  var LOGO_SOMBRE = "assets/logo-sombre.svg";

  /* ---------- Outils ---------- */
  function h(tag, attrs) {
    var el = document.createElement(tag);
    attrs = attrs || {};
    Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === "class") el.className = v;
      else if (k === "text") el.textContent = v;
      else if (k.indexOf("on") === 0) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? "" : v);
    });
    for (var i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function add(el, c) {
    if (c === null || c === undefined || c === false) return;
    if (Array.isArray(c)) { c.forEach(function (x) { add(el, x); }); return; }
    el.appendChild(typeof c === "string" || typeof c === "number" ? document.createTextNode(String(c)) : c);
  }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\u202f"); }
  function fmtDate(ts) { return new Date(ts).toLocaleDateString("fr-FR"); }
  function logo(sombre, hgt) {
    return h("img", { src: sombre ? LOGO_SOMBRE : LOGO_CLAIR, alt: "SPIRIT Cadeaux", class: "logo", style: "height:" + hgt + "px" });
  }
  function go(hash) { location.hash = hash; }
  function statusChip(o) {
    var late = S.isLate(o);
    return h("span", { class: "chip chip-" + (late ? "retard" : o.status) }, late ? "En retard" : window.STATUTS[o.status]);
  }

  /* ---------- Écrans bénéficiaire ---------- */
  function shell(content, active) {
    return h("div", { class: "phone" },
      h("div", { class: "phone-body" }, content),
      h("nav", { class: "tabbar", "aria-label": "Navigation" },
        tab("Catalogue", "#/catalogue", active === "catalogue"),
        tab("Mes commandes", "#/suivi", active === "suivi"),
        tab(cartLabel(), "#/panier", active === "panier"),
        h("button", { class: "tab", type: "button", onclick: function () { S.logout(); go("#/login"); } }, "Quitter")));
  }
  function cartLabel() { var n = S.cartCount(); return n ? "Panier (" + n + ")" : "Panier"; }
  function tab(label, href, on) {
    return h("a", { class: "tab" + (on ? " on" : ""), href: href, "aria-current": on ? "page" : null }, label);
  }

  function viewLogin() {
    var err = h("p", { class: "err", role: "alert" });
    var tel = h("input", { id: "tel", type: "tel", inputmode: "tel", autocomplete: "tel-national", value: "07 12 34 56 78", required: true });
    var code = h("input", { id: "code", type: "text", inputmode: "numeric", autocomplete: "one-time-code", maxlength: "7", value: "482 913", required: true, class: "code" });
    var form = h("form", { class: "login-form", novalidate: true, onsubmit: function (e) {
      e.preventDefault();
      var t = tel.value.replace(/\D/g, ""), c = code.value.replace(/\D/g, "");
      if (t.length !== 10) { err.textContent = "Saisissez un numéro à 10 chiffres."; tel.focus(); return; }
      if (c.length !== 6) { err.textContent = "Saisissez le code à 6 chiffres reçu par SMS."; code.focus(); return; }
      err.textContent = "";
      S.login(); go("#/catalogue");
    } },
      h("div", { class: "field" }, h("label", { for: "tel" }, "Numéro de téléphone"), h("div", { class: "row" }, h("span", { class: "prefix" }, "+225"), tel)),
      h("div", { class: "field" }, h("label", { for: "code" }, "Code reçu par SMS"), h("div", { class: "row" }, code)),
      err,
      h("button", { class: "btn", type: "submit" }, "Se connecter"),
      h("p", { class: "small" }, "Vos points restent valables jusqu'au " + window.BUDGET.validite + "."),
      h("p", { class: "small proto" }, "Prototype : tout numéro à 10 chiffres et tout code à 6 chiffres sont acceptés."));
    return h("div", { class: "phone login" },
      h("div", { class: "ghost", "aria-hidden": "true" }, "pts"),
      h("div", { class: "login-top" }, logo(true, 34)),
      h("h1", { class: "hero" }, h("span", { class: "thin" }, "Vos points."), h("span", { class: "bold" }, "Votre cadeau.")),
      h("p", { class: "lead" }, "Les points de votre agence vous attendent. Connectez-vous pour choisir votre cadeau."),
      form);
  }

  /* Illustration provisoire d'un cadeau (aplat aux couleurs SPIRIT + motif). */
  var SVGNS = "http://www.w3.org/2000/svg";
  function art(g, cls) {
    var i = window.GIFTS.indexOf(g), tint = window.ART_TINTS[i % window.ART_TINTS.length];
    var wrap = h("div", { class: "art " + (cls || ""), style: "background:" + tint.bg, "aria-hidden": "true" });
    var svg = document.createElementNS(SVGNS, "svg");
    svg.setAttribute("viewBox", "0 0 120 100");
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    svg.innerHTML = window.ART[g.id](tint.a, tint.b); /* contenu constant défini dans data.js */
    wrap.appendChild(svg);
    return wrap;
  }

  var currentCat = "Tout", shopQuery = "", shopSort = "pertinence";
  function heart(on) {
    var s = document.createElementNS(SVGNS, "svg");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("width", "20"); s.setAttribute("height", "20");
    s.innerHTML = '<path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z" fill="' + (on ? "#E2434F" : "none") + '" stroke="' + (on ? "#E2434F" : "#0E1A36") + '" stroke-width="2"/>';
    return s;
  }
  function giftCard(g, bal, rerender) {
    var rest = S.cartRest(), fav = S.favs().indexOf(g.id) >= 0, miss = g.points - rest, can = miss <= 0;
    var inCart = (S.cart().find(function (l) { return l.id === g.id; }) || {}).qty || 0;
    var favBtn = h("button", { class: "fav" + (fav ? " on" : ""), type: "button", "aria-label": (fav ? "Retirer des favoris : " : "Ajouter aux favoris : ") + g.name, "aria-pressed": fav ? "true" : "false", onclick: function (e) { e.preventDefault(); e.stopPropagation(); S.toggleFav(g.id); rerender(); } }, heart(fav));
    return h("article", { class: "card", "data-gift": g.id },
      h("a", { class: "card-link", href: "#/article/" + g.id, "aria-label": g.name },
        h("div", { class: "card-art" }, art(g), g.tag ? h("span", { class: "tagpill" }, g.tag) : null),
        h("div", { class: "card-body" },
          h("small", {}, g.cat),
          h("h3", {}, g.name),
          h("p", {}, g.desc || ""),
          h("div", { class: "card-foot" },
            h("span", { class: "price" }, fmt(g.points), h("i", {}, " pts")),
            can ? null : h("span", { class: "need" }, "Encore " + fmt(miss) + " pts")),
          can ? null : h("div", { class: "bar thin-bar" }, h("div", { style: "width:" + Math.max(4, Math.min(100, Math.round(Math.max(rest, 0) / g.points * 100))) + "%" })),
          inCart ? h("div", { class: "incart" }, inCart + " dans le panier") : null)),
      can ? h("button", { class: "add", type: "button", "aria-label": "Ajouter au panier : " + g.name, onclick: function () { S.cartAdd(g.id); rerender(); } }, inCart ? "Ajouter encore" : "Ajouter au panier") : null,
      favBtn);
  }
  function viewCatalogue() {
    var bal = S.balance();
    var next = window.GIFTS.filter(function (g) { return g.points > bal; }).sort(function (a, b) { return a.points - b.points; })[0];
    var cats = ["Tout"].concat(window.CATEGORIES, ["Mes favoris"]);
    var grid = h("div", { class: "grid", "data-testid": "grille" });
    var count = h("span", { class: "muted sm", "aria-live": "polite" });
    function fill() {
      var fav = S.favs();
      var list = window.GIFTS.filter(function (g) {
        if (currentCat === "Mes favoris") { if (fav.indexOf(g.id) < 0) return false; }
        else if (currentCat !== "Tout" && g.cat !== currentCat) return false;
        var q = shopQuery.trim().toLowerCase();
        return !q || (g.name + " " + g.cat + " " + (g.desc || "")).toLowerCase().indexOf(q) >= 0;
      });
      if (shopSort === "croissant") list.sort(function (a, b) { return a.points - b.points; });
      else if (shopSort === "decroissant") list.sort(function (a, b) { return b.points - a.points; });
      else list.sort(function (a, b) { return (b.tag ? 1 : 0) - (a.tag ? 1 : 0) || a.points - b.points; });
      count.textContent = list.length + (list.length > 1 ? " cadeaux" : " cadeau");
      grid.replaceChildren.apply(grid, list.length ? list.map(function (g) { return giftCard(g, bal, render); }) : [h("p", { class: "empty" }, currentCat === "Mes favoris" ? "Aucun favori pour le moment : touchez le cœur d'un cadeau pour le garder ici." : "Aucun cadeau ne correspond à votre recherche.")]);
    }
    var search = h("input", { id: "q", type: "search", placeholder: "Rechercher un cadeau", "aria-label": "Rechercher un cadeau", value: shopQuery, oninput: function (e) { shopQuery = e.target.value; fill(); } });
    var sort = h("select", { "aria-label": "Trier", onchange: function (e) { shopSort = e.target.value; fill(); } },
      [["pertinence", "Les plus choisis"], ["croissant", "Prix croissant"], ["decroissant", "Prix décroissant"]].map(function (o) { return h("option", { value: o[0], selected: o[0] === shopSort }, o[1]); }));
    fill();
    var pct = next ? Math.min(100, Math.round(bal / next.points * 100)) : 100;
    return h("div", { class: "shop" },
      h("header", { class: "shop-bar" },
        logo(true, 28),
        h("nav", { class: "shop-nav", "aria-label": "Navigation" }, h("a", { class: "on", href: "#/catalogue", "aria-current": "page" }, "Catalogue"), h("a", { href: "#/suivi" }, "Mes commandes"), h("a", { href: "#/panier", "data-testid": "lien-panier" }, cartLabel()),
          h("button", { type: "button", onclick: function () { S.logout(); go("#/login"); } }, "Quitter")),
        h("span", { class: "shop-user" }, S.state().user.name)),
      h("main", { class: "shop-main" },
        h("section", { class: "shop-hero" },
          h("div", { class: "hero-l" },
            h("div", { class: "kicker-l" }, "COMPTE POINTS DE L'AGENCE " + S.state().user.agence.toUpperCase()),
            h("div", { class: "balance-line" }, h("span", { class: "big light", "data-testid": "solde" }, fmt(bal)), h("span", { class: "unit-l" }, "points")),
            h("div", { class: "hero-sub" }, fmt(S.earned()) + " gagnés · " + fmt(S.used()) + " utilisés")),
          next ? h("div", { class: "hero-r" },
            h("div", { class: "kicker-l" }, "PROCHAIN CADEAU"),
            h("div", { class: "hero-next" }, next.name),
            h("div", { class: "bar on-dark", role: "progressbar", "aria-valuenow": pct, "aria-valuemin": 0, "aria-valuemax": 100 }, h("div", { style: "width:" + pct + "%" })),
            h("div", { class: "hero-sub" }, "Encore " + fmt(next.points - bal) + " points sur " + fmt(next.points))) : null),
        h("div", { class: "shop-tools" },
          h("div", { class: "chips", role: "tablist", "aria-label": "Catégories" }, cats.map(function (c) {
            return h("button", { class: "chip-f" + (c === currentCat ? " on" : ""), role: "tab", "aria-selected": c === currentCat ? "true" : "false", type: "button", onclick: function () { currentCat = c; render(); } }, c === "Tout" ? "Tous les cadeaux" : c);
          })),
          h("div", { class: "shop-find" }, search, sort)),
        count,
        grid),
      h("nav", { class: "tabbar", "aria-label": "Navigation mobile" },
        tab("Catalogue", "#/catalogue", true),
        tab("Mes commandes", "#/suivi", false),
        tab(cartLabel(), "#/panier", false),
        h("button", { class: "tab", type: "button", onclick: function () { S.logout(); go("#/login"); } }, "Quitter")));
  }

  function viewArticle(id) {
    var g = S.gift(id);
    if (!g) return notFound();
    var bal = S.balance(), enough = bal >= g.points;
    var err = h("p", { class: "err", role: "alert" });
    var adr = h("textarea", { id: "adr", rows: "2", placeholder: "Quartier, rue, repère", required: true });
    var ctc = h("input", { id: "ctc", type: "tel", inputmode: "tel", placeholder: "07 00 00 00 00", required: true });
    var form = h("form", { novalidate: true, onsubmit: function (e) {
      e.preventDefault();
      if (!adr.value.trim()) { err.textContent = "Indiquez l'adresse de livraison."; adr.focus(); return; }
      if (ctc.value.replace(/\D/g, "").length !== 10) { err.textContent = "Indiquez un numéro de contact à 10 chiffres."; ctc.focus(); return; }
      var r = S.place(g.id, { adresse: adr.value.trim().slice(0, 300), contact: ctc.value.trim().slice(0, 20) });
      if (r.error) { err.textContent = r.error; return; }
      go("#/confirmation/" + r.order.id);
    } },
      h("div", { class: "field" }, h("label", { for: "adr" }, "Adresse de livraison"), adr),
      h("div", { class: "field" }, h("label", { for: "ctc" }, "Contact pour la livraison"), ctc),
      err,
      h("div", { class: "muted sm after" }, "Solde de l'agence après commande ", h("b", {}, enough ? fmt(bal - g.points) + " points" : "insuffisant")),
      h("button", { class: "btn", type: "submit", disabled: !enough }, "Commander pour " + fmt(g.points) + " points"),
      h("button", { class: "btn ghost-btn nomt", type: "button", disabled: S.cartRest() < g.points, onclick: function () { var r = S.cartAdd(g.id); if (r.error) { err.textContent = r.error; return; } go("#/panier"); } }, "Ajouter au panier"));
    return h("div", { class: "phone" }, h("div", { class: "phone-body flush" },
      h("div", { class: "hero-pic" }, art(g, "big-art"), h("a", { class: "back", href: "#/catalogue" }, "Retour")),
      h("div", { class: "pad" },
        h("div", { class: "kicker" }, g.cat.toUpperCase() + (g.tag ? " · " + g.tag : "")),
        h("h1", { class: "title" }, g.name),
        h("div", { class: "balance-line" }, h("span", { class: "big m" }, fmt(g.points)), h("span", { class: "unit" }, "points"), g.note ? h("span", { class: "muted xs" }, g.note) : null),
        h("h2", { class: "h2" }, "Inclus"),
        h("ul", { class: "incl" }, g.inclus.map(function (x) { return h("li", {}, x); })),
        h("h2", { class: "h2" }, "Livraison sous 2 semaines"),
        h("p", { class: "muted sm" }, "En cas de rupture, le marchand vous propose 2 ou 3 articles de valeur proche. Rien ne vous est envoyé sans votre accord, et vos points sont recrédités si rien ne convient."),
        form)));
  }

  function viewConfirmation(arg) {
    var ids = String(arg).split(",").filter(Boolean).slice(0, 50);
    var orders = ids.map(function (i) { return S.order(i); });
    if (!orders.length || orders.some(function (o) { return !o || !o.mine; })) return notFound();
    var total = orders.reduce(function (s, o) { return s + o.points; }, 0);
    var due = Math.max.apply(null, orders.map(S.dueDate));
    function step(on, when, what) {
      return h("li", { class: on ? "now" : "" }, h("span", { class: "dot" }), h("div", {}, h("b", {}, when), h("div", { class: "muted sm" }, what)));
    }
    var many = orders.length > 1;
    return h("div", { class: "phone" }, h("div", { class: "phone-body" },
      logo(false, 26),
      h("div", { class: "kicker mt" }, many ? "COMMANDES N° " + orders[0].id + " À " + orders[orders.length - 1].id : "COMMANDE N° " + orders[0].id),
      h("h1", { class: "huge" }, h("span", { class: "thin" }, many ? "Commandes " : "Commande "), h("span", { class: "bold" }, many ? "validées" : "validée")),
      h("ul", { class: "recap-list" }, orders.map(function (o) { return h("li", {}, h("span", {}, S.gift(o.itemId).name), h("b", {}, fmt(o.points))); })),
      h("div", { class: "recap" }, h("span", {}, "Points débités"), h("b", {}, "−" + fmt(total))),
      h("div", { class: "balance-line" }, h("span", { class: "big m" }, fmt(S.balance())), h("span", { class: "unit" }, "points restants à l'agence")),
      h("ol", { class: "steps" },
        step(true, "Aujourd'hui", many ? "Commandes transmises aux marchands." : "Commande transmise au marchand."),
        step(false, "Sous 3 jours", "Le marchand confirme ou propose des remplacements."),
        step(false, "Sous 2 semaines", "Livraison au plus tard le " + fmtDate(due) + ".")),
      h("a", { class: "btn ghost-btn", href: "#/suivi" }, many ? "Suivre mes commandes" : "Suivre ma commande"),
      h("a", { class: "link", href: "#/catalogue" }, "Retour au catalogue")));
  }

  function viewPanier() {
    var lines = S.cart();
    var err = h("p", { class: "err", role: "alert" });
    var body;
    if (!lines.length) {
      body = h("div", { class: "empty-cart" }, h("p", { class: "muted" }, "Votre panier est vide."), h("a", { class: "btn ghost-btn", href: "#/catalogue" }, "Voir le catalogue"));
    } else {
      var adr = h("textarea", { id: "p-adr", rows: "2", placeholder: "Quartier, rue, repère", required: true });
      var ctc = h("input", { id: "p-ctc", type: "tel", inputmode: "tel", placeholder: "07 00 00 00 00", required: true });
      var total = S.cartTotal(), after = S.balance() - total;
      body = h("div", {},
        h("ul", { class: "cart-lines" }, lines.map(function (l) {
          var g = S.gift(l.id);
          return h("li", { class: "cart-line", "data-line": l.id },
            h("div", { class: "cart-thumb" }, art(g)),
            h("div", { class: "cart-info" },
              h("b", {}, g.name),
              h("span", { class: "muted xs" }, fmt(g.points) + " points l'unité"),
              h("div", { class: "qty" },
                h("button", { type: "button", "aria-label": "Retirer un exemplaire : " + g.name, onclick: function () { S.cartSet(l.id, l.qty - 1); render(); } }, "−"),
                h("span", { "aria-live": "polite" }, String(l.qty)),
                h("button", { type: "button", "aria-label": "Ajouter un exemplaire : " + g.name, disabled: S.cartRest() < g.points || l.qty >= 10, onclick: function () { S.cartSet(l.id, l.qty + 1); render(); } }, "+"),
                h("button", { class: "rm", type: "button", onclick: function () { S.cartSet(l.id, 0); render(); } }, "Supprimer"))),
            h("div", { class: "cart-pts" }, fmt(g.points * l.qty)));
        })),
        h("div", { class: "recap" }, h("span", {}, "Total du panier"), h("b", { "data-testid": "total-panier" }, fmt(total) + " points")),
        h("div", { class: "muted sm after" }, "Solde de l'agence après commande ", h("b", {}, fmt(after) + " points")),
        h("form", { novalidate: true, class: "cart-form", onsubmit: function (e) {
          e.preventDefault();
          if (!adr.value.trim()) { err.textContent = "Indiquez l'adresse de livraison."; adr.focus(); return; }
          if (ctc.value.replace(/\D/g, "").length !== 10) { err.textContent = "Indiquez un numéro de contact à 10 chiffres."; ctc.focus(); return; }
          var r = S.checkout({ adresse: adr.value.trim().slice(0, 300), contact: ctc.value.trim().slice(0, 20) });
          if (r.error) { err.textContent = r.error; return; }
          go("#/confirmation/" + r.ids.join(","));
        } },
          h("div", { class: "field" }, h("label", { for: "p-adr" }, "Adresse de livraison"), adr),
          h("div", { class: "field" }, h("label", { for: "p-ctc" }, "Contact pour la livraison"), ctc),
          err,
          h("button", { class: "btn", type: "submit" }, "Valider la commande · " + fmt(total) + " points")),
        h("button", { class: "link btn-link", type: "button", onclick: function () { S.cartClear(); render(); } }, "Vider le panier"));
    }
    return shell(h("div", {}, logo(false, 26), h("h1", { class: "huge sm" }, h("span", { class: "thin" }, "Mon "), h("span", { class: "bold" }, "panier")), body), "panier");
  }

  function viewSuivi() {
    var mine = S.myOrders();
    var attente = mine.filter(function (o) { return o.status === "choix_attendu"; });
    var autres = mine.filter(function (o) { return o.status !== "choix_attendu"; });
    var blocks = [];
    attente.forEach(function (o) { blocks.push(choiceBlock(o)); });
    var progress = h("div", { class: "orders" }, autres.length ? autres.map(orderRow) : (attente.length ? null : h("p", { class: "muted" }, "Aucune commande pour le moment.")));
    return shell(h("div", {},
      logo(false, 26),
      h("h1", { class: "huge sm" }, h("span", { class: "thin" }, "Mes "), h("span", { class: "bold" }, "commandes")),
      blocks, progress), "suivi");
  }
  function orderRow(o) {
    var g = S.gift(o.itemId), idx = { a_transmettre: 1, chez_marchand: 2, expediee: 3, livree: 3, annulee: 0 }[o.status];
    return h("div", { class: "order", "data-order": o.id },
      h("div", { class: "order-top" }, h("b", {}, "N° " + o.id), statusChip(o)),
      h("div", {}, g.name),
      h("div", { class: "muted xs" }, fmt(o.points) + " points · livraison avant le " + fmtDate(S.dueDate(o))),
      o.status === "annulee" ? h("div", { class: "muted xs" }, "Points recrédités à l'agence.") :
        h("div", { class: "seg" }, [1, 2, 3].map(function (i) { return h("div", { class: i <= idx ? "on" : "" }); })));
  }
  function choiceBlock(o) {
    var g = S.gift(o.itemId), picked = null;
    var err = h("p", { class: "err", role: "alert" });
    var name = "alt-" + o.id;
    var radios = (o.alts || []).map(function (aid, i) {
      var a = S.gift(aid), diff = a.points - o.points;
      var input = h("input", { type: "radio", name: name, value: aid, id: name + i, onchange: function () { picked = aid; } });
      return h("label", { class: "alt", for: name + i }, input,
        h("span", { class: "alt-main" }, h("b", {}, a.name),
          h("span", { class: "muted xs" }, fmt(a.points) + " points" + (diff > 0 ? " · + " + fmt(diff) + " points à régler sur le solde de l'agence" : diff < 0 ? " · " + fmt(-diff) + " points restitués" : ""))));
    });
    return h("section", { class: "choice", "data-order": o.id, "aria-label": "Choix de remplacement" },
      h("div", { class: "order-top" }, h("b", {}, "N° " + o.id), statusChip(o)),
      h("p", {}, h("b", {}, g.name), " n'est plus disponible chez le marchand. Choisissez l'un de ces articles :"),
      h("div", { class: "alts" }, radios),
      err,
      h("button", { class: "btn", type: "button", onclick: function () {
        if (!picked) { err.textContent = "Sélectionnez un article."; return; }
        var r = S.chooseAlt(o.id, picked);
        if (r.error) { err.textContent = r.error; return; }
        render();
      } }, "Valider mon choix"),
      h("button", { class: "link btn-link", type: "button", onclick: function () { S.refuseAll(o.id); render(); } }, "Aucun ne me convient : recréditer mes points"));
  }

  function notFound() {
    return h("div", { class: "phone" }, h("div", { class: "phone-body" }, h("p", {}, "Page introuvable."), h("a", { class: "link", href: "#/catalogue" }, "Retour au catalogue")));
  }

  /* ---------- Espace administrateur ---------- */
  var adminFilter = "Toutes";
  function viewAdmin() {
    var orders = S.state().orders.slice().sort(function (a, b) { return b.createdAt - a.createdAt; });
    var aTransmettre = orders.filter(function (o) { return o.status === "a_transmettre"; }).length;
    var choix = orders.filter(function (o) { return o.status === "choix_attendu"; }).length;
    var retard = orders.filter(S.isLate).length;
    var filtres = { "Toutes": function () { return true; }, "À transmettre": function (o) { return o.status === "a_transmettre"; }, "Choix attendu": function (o) { return o.status === "choix_attendu"; }, "En retard": S.isLate };
    var shown = orders.filter(filtres[adminFilter]);
    var b = window.BUDGET, conso = 61200 + S.consumed();
    var pctAttr = Math.round(b.attribues / b.achetes * 1000) / 10, pctConso = Math.round(conso / b.achetes * 1000) / 10;
    function kpi(n, label, alert) { return h("div", { class: "kpi" + (alert ? " alert" : "") }, h("div", { class: "kpi-n" }, fmt(n)), h("div", { class: "muted sm" }, label)); }
    function actions(o) {
      var a = [];
      if (o.status === "a_transmettre") a.push(btn("Transmettre", function () { S.adminSet(o.id, "chez_marchand"); }));
      if (["a_transmettre", "chez_marchand"].includes(o.status) && o.mine) a.push(btn("Signaler une rupture", function () { S.signalRupture(o.id); }));
      if (o.status === "chez_marchand") a.push(btn("Marquer expédiée", function () { S.adminSet(o.id, "expediee"); }));
      if (o.status === "expediee") a.push(btn("Marquer livrée", function () { S.adminSet(o.id, "livree"); }));
      return a;
    }
    function btn(label, fn) { return h("button", { class: "mini", type: "button", onclick: function () { fn(); render(); } }, label); }
    return h("div", { class: "admin" },
      h("header", { class: "admin-bar" }, logo(true, 28),
        h("nav", { class: "admin-nav", "aria-label": "Administration" }, h("span", { class: "on" }, "Commandes"), h("span", {}, "Catalogue"), h("span", {}, "Entreprises"), h("span", {}, "Marchands"), h("span", {}, "Soldes")),
        h("a", { class: "admin-link", href: "#/login" }, "Espace bénéficiaire")),
      h("main", { class: "admin-main" },
        h("h1", { class: "huge" }, h("span", { class: "thin" }, "Commandes "), h("span", { class: "bold" }, "à suivre")),
        h("div", { class: "kpis" }, kpi(aTransmettre, "à transmettre aux marchands"), kpi(choix, "en attente du choix de l'agence"), kpi(retard, "en retard", true), kpi(conso, "points consommés ce mois-ci")),
        h("div", { class: "admin-grid" },
          h("div", {},
            h("div", { class: "tabs", role: "tablist" }, Object.keys(filtres).map(function (f) {
              return h("button", { class: "t" + (f === adminFilter ? " on" : ""), role: "tab", "aria-selected": f === adminFilter ? "true" : "false", type: "button", onclick: function () { adminFilter = f; render(); } }, f);
            })),
            h("div", { class: "table-wrap" }, h("table", { class: "tbl" },
              h("thead", {}, h("tr", {}, ["N°", "Agence", "Article", "Marchand", "Points", "Statut", "Échéance", "Actions"].map(function (c) { return h("th", { scope: "col" }, c); }))),
              h("tbody", {}, shown.map(function (o) {
                var g = S.gift(o.itemId);
                return h("tr", { "data-order": o.id }, h("th", { scope: "row" }, o.id), h("td", {}, o.agence), h("td", {}, g.name), h("td", {}, g.merchant), h("td", { class: "num" }, fmt(o.points)), h("td", {}, statusChip(o)), h("td", {}, fmtDate(S.dueDate(o))), h("td", {}, h("div", { class: "acts-in" }, actions(o))));
              }))))),
          h("aside", { class: "budget" },
            h("div", { class: "kicker" }, "ENTREPRISE CLIENTE · BUDGET FERMÉ"),
            h("h2", { class: "bname" }, b.entreprise),
            h("div", { class: "balance-line" }, h("span", { class: "big m thin" }, fmt(b.achetes)), h("span", { class: "unit sm" }, "points achetés")),
            h("div", { class: "muted xs" }, "pour l'ensemble des agences du client"),
            h("div", { class: "stack", role: "img", "aria-label": "Consommés " + pctConso + " %, attribués " + pctAttr + " %" }, h("div", { class: "s-attr", style: "width:" + pctAttr + "%" }), h("div", { class: "s-conso", style: "width:" + pctConso + "%" })),
            leg("conso", "Consommés", fmt(conso) + " · " + String(pctConso).replace(".", ",") + " %"),
            leg("attr", "Attribués aux agences", fmt(b.attribues) + " · " + String(pctAttr).replace(".", ",") + " %"),
            leg("rest", "Reste à attribuer", fmt(b.achetes - b.attribues) + " · " + String(Math.round((100 - pctAttr) * 10) / 10).replace(".", ",") + " %"),
            h("p", { class: "muted sm rule" }, "Barème des points : celui du catalogue BDU. Validité des points : jusqu'au " + b.validite + "."),
            h("button", { class: "mini", type: "button", onclick: function () { if (confirm("Réinitialiser les données d'exemple ?")) { S.reset(); render(); } } }, "Réinitialiser la démo")))));
  }
  function leg(k, label, val) { return h("div", { class: "leg" }, h("span", {}, h("i", { class: "sw sw-" + k }), label), h("b", {}, val)); }

  /* ---------- Routage ---------- */
  function render() {
    var hash = location.hash || "#/login";
    var parts = hash.replace(/^#\//, "").split("/");
    var route = parts[0], arg = parts[1] ? decodeURIComponent(parts[1]) : "";
    var open = ["login", "admin"];
    if (!S.state().loggedIn && open.indexOf(route) === -1) { go("#/login"); return; }
    var view;
    switch (route) {
      case "login": view = viewLogin(); break;
      case "catalogue": view = viewCatalogue(); break;
      case "article": view = viewArticle(arg); break;
      case "confirmation": view = viewConfirmation(arg); break;
      case "panier": view = viewPanier(); break;
      case "suivi": view = viewSuivi(); break;
      case "admin": view = viewAdmin(); break;
      default: view = notFound();
    }
    document.body.className = route === "login" ? "dark" : (route === "admin" ? "wide" : (route === "catalogue" ? "shopwide" : ""));
    app.replaceChildren(view);
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", render);
  render();
})();
