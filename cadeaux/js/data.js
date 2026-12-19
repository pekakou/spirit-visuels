/* Données d'exemple. Barème en points repris du catalogue BDU.
   Les noms d'articles sont généralistes : à remplacer par le vrai catalogue. */
window.CATEGORIES = ["Équipe", "Équipement", "Bons d'achat", "Reconnaissance", "Gourmand"];

window.GIFTS = [
  { id: "troph", desc: "Trophée gravé au nom de l'agence, remis en équipe.",  name: "Trophée de l'excellence client", cat: "Reconnaissance", points: 400,  tag: "COUP DE CŒUR", merchant: "[Atelier D]", inclus: ["Trophée gravé", "Étui de présentation"] },
  { id: "pdej", desc: "Livré à l'agence avant l'ouverture, pour toute l'équipe.",   name: "Petit-déjeuner d'équipe",        cat: "Équipe",         points: 600,  tag: "POPULAIRE",    merchant: "[Traiteur C]", inclus: ["Boissons chaudes et froides", "Viennoiseries", "Livraison sur le lieu de travail"] },
  { id: "bon10", desc: "Cinq bons à répartir entre les membres de l'équipe.",  name: "Bons d'achat 10 000 FCFA",       cat: "Bons d'achat",   points: 800,  tag: "",             merchant: "[Boutique B]", note: "Lot de 5 · 50 000 FCFA", inclus: ["5 bons de 10 000 FCFA", "Utilisables en boutique"] },
  { id: "spk", desc: "Pour l'espace de pause de l'agence.",    name: "Enceinte portable Bluetooth",    cat: "Équipement",     points: 900,  tag: "POPULAIRE",    merchant: "[Boutique A]", inclus: ["Enceinte neuve", "Câble de charge", "Garantie du marchand"] },
  { id: "panier", desc: "Produits locaux à partager entre collègues.", name: "Panier gourmand",                cat: "Gourmand",       points: 1000, tag: "",             merchant: "[Boutique B]", inclus: ["Sélection de produits locaux", "Emballage cadeau"] },
  { id: "polo", desc: "Un polo par collaborateur, marqué sur demande.",   name: "Polo d'équipe",                  cat: "Équipe",         points: 1200, tag: "",             merchant: "[Atelier D]", inclus: ["Polo à la taille choisie", "Marquage sur demande"] },
  { id: "casque", desc: "Pour les formations en ligne et les appels.", name: "Casque audio sans fil",          cat: "Équipement",     points: 1400, tag: "",             merchant: "[Boutique A]", inclus: ["Casque neuf", "Câble de charge", "Garantie du marchand"] },
  { id: "resto", desc: "Un repas pour toute l'équipe, réservé par le marchand.",  name: "Déjeuner d'équipe au restaurant", cat: "Équipe",        points: 1500, tag: "",             merchant: "[Restaurant E]", inclus: ["Menu pour l'équipe", "Réservation par le marchand"] },
  { id: "cafe", desc: "Une machine neuve pour la salle de pause.",   name: "Machine à café pour l'agence",   cat: "Équipement",     points: 2000, tag: "COUP DE CŒUR", merchant: "[Boutique A]", inclus: ["Machine neuve", "Garantie du marchand"] },
  { id: "team", desc: "Une activité à vivre ensemble, organisée par le marchand.",   name: "Activité d'équipe",              cat: "Équipe",         points: 3000, tag: "",             merchant: "[Organisateur F]", inclus: ["Activité pour l'équipe", "Organisation par le marchand"] },
  { id: "tab", desc: "Pour les présentations et le travail sur le terrain.",    name: "Tablette tactile",               cat: "Équipement",     points: 3500, tag: "",             merchant: "[Boutique A]", inclus: ["Tablette neuve", "Garantie du marchand"] }
];

/* Budget fermé de l'entreprise cliente (exemple) */
window.BUDGET = { entreprise: "[NOM DE L'ENTREPRISE]", achetes: 200000, attribues: 145000, validite: "[DATE DE VALIDITÉ]" };

window.STATUTS = {
  a_transmettre: "À transmettre",
  chez_marchand: "Chez le marchand",
  choix_attendu: "Choix attendu",
  expediee: "Expédiée",
  livree: "Livrée",
  annulee: "Annulée"
};

/* Illustrations provisoires (aplats aux couleurs de la charte), en attendant les vraies photos.
   c1 = couleur du motif, c2 = accent. Contenu constant, jamais issu d'une saisie. */
window.ART = {
  troph:  function (a, b) { return '<path d="M46 22h28v22c0 12-6 19-14 19s-14-7-14-19z" fill="' + a + '"/><path d="M46 28H34c0 13 5 19 13 21M74 28h12c0 13-5 19-13 21" stroke="' + a + '" stroke-width="5" fill="none"/><rect x="55" y="63" width="10" height="12" fill="' + a + '"/><rect x="43" y="75" width="34" height="8" fill="' + b + '"/>'; },
  pdej:   function (a, b) { return '<path d="M34 46h42v18c0 10-8 16-21 16s-21-6-21-16z" fill="' + a + '"/><path d="M76 52h8a8 8 0 0 1 0 16h-8" stroke="' + a + '" stroke-width="5" fill="none"/><path d="M46 36c-4-6 4-8 0-14M60 36c-4-6 4-8 0-14" stroke="' + b + '" stroke-width="4" fill="none" stroke-linecap="round"/>'; },
  bon10:  function (a, b) { return '<rect x="30" y="26" width="58" height="34" fill="' + b + '" transform="rotate(-8 59 43)"/><rect x="34" y="36" width="58" height="34" fill="' + a + '" transform="rotate(4 63 53)"/><rect x="42" y="46" width="22" height="6" fill="' + b + '" transform="rotate(4 63 53)"/><rect x="42" y="57" width="36" height="5" fill="' + b + '" transform="rotate(4 63 53)"/>'; },
  spk:    function (a, b) { return '<rect x="38" y="22" width="44" height="60" rx="8" fill="' + a + '"/><circle cx="60" cy="38" r="6" fill="' + b + '"/><circle cx="60" cy="62" r="13" fill="' + b + '"/><circle cx="60" cy="62" r="5" fill="' + a + '"/>'; },
  panier: function (a, b) { return '<path d="M42 44a18 18 0 0 1 36 0" stroke="' + b + '" stroke-width="5" fill="none"/><path d="M30 44h60l-6 36H36z" fill="' + a + '"/><path d="M46 54v18M60 54v18M74 54v18" stroke="' + b + '" stroke-width="4"/>'; },
  polo:   function (a, b) { return '<path d="M44 24l-18 10 8 16 8-4v34h36V46l8 4 8-16-18-10-10 8h-12z" fill="' + a + '"/><path d="M52 24l8 12 8-12" stroke="' + b + '" stroke-width="4" fill="none"/>'; },
  casque: function (a, b) { return '<path d="M32 62V50a28 28 0 0 1 56 0v12" stroke="' + a + '" stroke-width="6" fill="none"/><rect x="26" y="56" width="16" height="26" rx="6" fill="' + b + '"/><rect x="78" y="56" width="16" height="26" rx="6" fill="' + b + '"/>'; },
  resto:  function (a, b) { return '<circle cx="60" cy="50" r="28" fill="' + a + '"/><circle cx="60" cy="50" r="17" fill="' + b + '"/><path d="M20 28v44M16 28v14a4 4 0 0 0 8 0V28" stroke="' + a + '" stroke-width="4" fill="none"/><path d="M98 28h5v44h-5zM98 28c-8 4-8 20 0 24z" fill="' + a + '"/>'; },
  cafe:   function (a, b) { return '<rect x="34" y="20" width="52" height="64" rx="6" fill="' + a + '"/><rect x="42" y="30" width="36" height="14" fill="' + b + '"/><rect x="50" y="52" width="20" height="4" fill="' + b + '"/><rect x="48" y="60" width="24" height="18" fill="' + b + '"/>'; },
  team:   function (a, b) { return '<circle cx="60" cy="34" r="11" fill="' + a + '"/><path d="M40 78c0-14 9-22 20-22s20 8 20 22z" fill="' + a + '"/><circle cx="32" cy="42" r="8" fill="' + b + '"/><path d="M18 78c0-11 6-17 14-17 4 0 7 1 9 4-4 4-6 8-6 13z" fill="' + b + '"/><circle cx="88" cy="42" r="8" fill="' + b + '"/><path d="M102 78c0-11-6-17-14-17-4 0-7 1-9 4 4 4 6 8 6 13z" fill="' + b + '"/>'; },
  tab:    function (a, b) { return '<rect x="26" y="22" width="68" height="56" rx="6" fill="' + a + '"/><rect x="32" y="28" width="56" height="42" fill="' + b + '"/><circle cx="60" cy="74" r="2" fill="' + b + '"/>'; }
};
/* Fonds d'illustration : pastel, gris-bleu, bleu nuit. */
window.ART_TINTS = [
  { bg: "#F2A6A0", a: "#0E1A36", b: "#FFFFFF" },
  { bg: "#DDE3EE", a: "#1C356B", b: "#E2434F" },
  { bg: "#1C356B", a: "#FFFFFF", b: "#F2A6A0" }
];
