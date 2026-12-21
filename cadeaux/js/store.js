/* État de l'application, conservé dans le navigateur (localStorage).
   Prototype : à remplacer par une base de données et une API. */
(function () {
  var KEY = "spirit-cadeaux-v1";
  var DAY = 86400000;

  function gift(id) { return window.GIFTS.find(function (g) { return g.id === id; }); }

  function seed() {
    var now = Date.now();
    function ord(n, agence, itemId, status, daysAgo) {
      var g = gift(itemId);
      return { id: n, agence: agence, itemId: itemId, points: g.points, status: status, createdAt: now - daysAgo * DAY, mine: false };
    }
    return {
      loggedIn: false,
      user: { name: "Awa K.", agence: "[NOM DE L'AGENCE]" },
      ledger: [{ at: now, label: "Points attribués à l'agence", delta: 1200 }],
      nextId: 129,
      orders: [
        ord("00127", "Agence [B]", "bon10", "chez_marchand", 6),
        ord("00119", "Agence [C]", "pdej", "chez_marchand", 20),
        ord("00117", "Agence [D]", "troph", "expediee", 12),
        ord("00114", "Agence [B]", "panier", "livree", 5)
      ]
    };
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* stockage indisponible : on repart d'un état neuf */ }
    return seed();
  }

  var state = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  var Store = {
    state: function () { return state; },
    reset: function () { state = seed(); save(); },
    gift: gift,
    /* ----- Panier : plusieurs cadeaux avec quantité, validés en une seule commande ----- */
    cart: function () {
      if (!Array.isArray(state.cart)) state.cart = [];
      var kept = state.cart.filter(function (l) { return gift(l.id); });
      if (kept.length !== state.cart.length) state.cart = kept; /* retire les articles qui n'existent plus, sans copier sinon */
      return state.cart;
    },
    cartCount: function () { return Store.cart().reduce(function (s, l) { return s + l.qty; }, 0); },
    cartTotal: function () { return Store.cart().reduce(function (s, l) { return s + l.qty * gift(l.id).points; }, 0); },
    cartRest: function () { return Store.balance() - Store.cartTotal(); },
    cartAdd: function (id) { return Store.cartSet(id, ((Store.cart().find(function (l) { return l.id === id; }) || {}).qty || 0) + 1); },
    cartSet: function (id, qty) {
      var g = gift(id);
      if (!g) return { error: "Article introuvable." };
      qty = Math.floor(Number(qty));
      if (!(qty >= 0)) return { error: "Quantité invalide." };
      if (qty > 10) return { error: "Maximum 10 exemplaires par cadeau." };
      var rest = Store.cartRest(), c = Store.cart(), line = c.find(function (l) { return l.id === id; });
      var delta = (qty - (line ? line.qty : 0)) * g.points;
      if (delta > rest) return { error: "Solde de points insuffisant." };
      if (qty === 0) state.cart = c.filter(function (l) { return l.id !== id; });
      else if (line) line.qty = qty; else c.push({ id: id, qty: qty });
      save();
      return { ok: true };
    },
    cartClear: function () { state.cart = []; save(); },
    /* Valide le panier d'un coup : tout est débité ou rien. Une commande par exemplaire. */
    checkout: function (delivery) {
      var c = Store.cart();
      if (!c.length) return { error: "Le panier est vide." };
      if (Store.cartTotal() > Store.balance()) return { error: "Solde de points insuffisant." };
      var made = [];
      c.forEach(function (l) {
        for (var i = 0; i < l.qty; i++) {
          var g = gift(l.id), id = String(state.nextId++).padStart(5, "0");
          state.orders.push({ id: id, agence: state.user.agence, itemId: l.id, points: g.points, status: "a_transmettre", createdAt: Date.now(), mine: true, delivery: delivery });
          state.ledger.push({ at: Date.now(), label: "Commande N° " + id, delta: -g.points });
          made.push(id);
        }
      });
      state.cart = [];
      save();
      return { ids: made };
    },
    favs: function () { return state.favs || []; },
    toggleFav: function (id) {
      state.favs = state.favs || [];
      var i = state.favs.indexOf(id);
      if (i >= 0) state.favs.splice(i, 1); else state.favs.push(id);
      save();
    },
    login: function () { state.loggedIn = true; save(); },
    logout: function () { state.loggedIn = false; save(); },
    balance: function () { return state.ledger.reduce(function (s, l) { return s + l.delta; }, 0); },
    earned: function () { return state.ledger.filter(function (l) { return l.delta > 0 && l.label.indexOf("Points attribués") === 0; }).reduce(function (s, l) { return s + l.delta; }, 0); },
    used: function () { return Math.max(0, Store.earned() - Store.balance()); },
    myOrders: function () { return state.orders.filter(function (o) { return o.mine; }).sort(function (a, b) { return b.createdAt - a.createdAt; }); },
    order: function (id) { return state.orders.find(function (o) { return o.id === id; }); },
    dueDate: function (o) { return o.createdAt + 14 * DAY; },
    isLate: function (o) { return !["livree", "annulee", "expediee"].includes(o.status) && Date.now() > Store.dueDate(o); },

    /* Commande : débit immédiat des points, refus si le solde est insuffisant. */
    place: function (itemId, delivery) {
      var g = gift(itemId);
      if (!g) return { error: "Article introuvable." };
      if (Store.balance() < g.points) return { error: "Solde de points insuffisant." };
      var id = String(state.nextId++).padStart(5, "0");
      var o = { id: id, agence: state.user.agence, itemId: itemId, points: g.points, status: "a_transmettre", createdAt: Date.now(), mine: true, delivery: delivery };
      state.orders.push(o);
      state.ledger.push({ at: Date.now(), label: "Commande N° " + id, delta: -g.points });
      save();
      return { order: o };
    },

    /* Le marchand signale une rupture et propose jusqu'à 3 articles au prix proche. */
    signalRupture: function (id) {
      var o = Store.order(id);
      if (!o || ["livree", "annulee", "expediee", "choix_attendu"].includes(o.status)) return false;
      var alts = window.GIFTS.filter(function (g) { return g.id !== o.itemId; })
        .sort(function (a, b) { return Math.abs(a.points - o.points) - Math.abs(b.points - o.points); })
        .slice(0, 3).map(function (g) { return g.id; });
      o.alts = alts;
      o.status = "choix_attendu";
      save();
      return true;
    },

    /* Choix du remplacement. Si l'article est plus cher, l'écart est pris sur le solde de l'agence. */
    chooseAlt: function (id, altId) {
      var o = Store.order(id);
      if (!o || o.status !== "choix_attendu" || !(o.alts || []).includes(altId)) return { error: "Choix impossible." };
      var g = gift(altId);
      var diff = g.points - o.points;
      if (diff > 0 && Store.balance() < diff) return { error: "Solde insuffisant pour régler l'écart de " + diff + " points." };
      if (diff !== 0) state.ledger.push({ at: Date.now(), label: "Écart de prix, commande N° " + o.id, delta: -diff });
      o.itemId = altId; o.points = g.points; o.alts = null; o.status = "chez_marchand";
      save();
      return { order: o, diff: diff };
    },

    /* Aucune alternative ne convient : annulation et recréditation. */
    refuseAll: function (id) {
      var o = Store.order(id);
      if (!o || o.status !== "choix_attendu") return false;
      state.ledger.push({ at: Date.now(), label: "Recréditation, commande N° " + o.id, delta: o.points });
      o.status = "annulee"; o.alts = null;
      save();
      return true;
    },

    adminSet: function (id, status) {
      var o = Store.order(id);
      if (!o || !window.STATUTS[status]) return false;
      o.status = status; save(); return true;
    },

    /* Points consommés par les commandes de l'agence connectée (le reste du budget est un exemple). */
    consumed: function () {
      return state.orders.filter(function (o) { return o.mine && o.status !== "annulee"; }).reduce(function (s, o) { return s + o.points; }, 0);
    }
  };
  window.Store = Store;
})();
