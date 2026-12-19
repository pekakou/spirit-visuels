/* Données d'exemple. Barème en points repris du catalogue BDU.
   Les noms d'articles sont généralistes : à remplacer par le vrai catalogue. */
window.CATEGORIES = ["Équipe", "Équipement", "Bons d'achat", "Reconnaissance", "Gourmand"];

window.GIFTS = [
  { id: "troph",  name: "Trophée de l'excellence client", cat: "Reconnaissance", points: 400,  tag: "COUP DE CŒUR", merchant: "[Atelier D]", inclus: ["Trophée gravé", "Étui de présentation"] },
  { id: "pdej",   name: "Petit-déjeuner d'équipe",        cat: "Équipe",         points: 600,  tag: "POPULAIRE",    merchant: "[Traiteur C]", inclus: ["Boissons chaudes et froides", "Viennoiseries", "Livraison sur le lieu de travail"] },
  { id: "bon10",  name: "Bons d'achat 10 000 FCFA",       cat: "Bons d'achat",   points: 800,  tag: "",             merchant: "[Boutique B]", note: "Lot de 5 · 50 000 FCFA", inclus: ["5 bons de 10 000 FCFA", "Utilisables en boutique"] },
  { id: "spk",    name: "Enceinte portable Bluetooth",    cat: "Équipement",     points: 900,  tag: "POPULAIRE",    merchant: "[Boutique A]", inclus: ["Enceinte neuve", "Câble de charge", "Garantie du marchand"] },
  { id: "panier", name: "Panier gourmand",                cat: "Gourmand",       points: 1000, tag: "",             merchant: "[Boutique B]", inclus: ["Sélection de produits locaux", "Emballage cadeau"] },
  { id: "polo",   name: "Polo d'équipe",                  cat: "Équipe",         points: 1200, tag: "",             merchant: "[Atelier D]", inclus: ["Polo à la taille choisie", "Marquage sur demande"] },
  { id: "casque", name: "Casque audio sans fil",          cat: "Équipement",     points: 1400, tag: "",             merchant: "[Boutique A]", inclus: ["Casque neuf", "Câble de charge", "Garantie du marchand"] },
  { id: "resto",  name: "Déjeuner d'équipe au restaurant", cat: "Équipe",        points: 1500, tag: "",             merchant: "[Restaurant E]", inclus: ["Menu pour l'équipe", "Réservation par le marchand"] },
  { id: "cafe",   name: "Machine à café pour l'agence",   cat: "Équipement",     points: 2000, tag: "COUP DE CŒUR", merchant: "[Boutique A]", inclus: ["Machine neuve", "Garantie du marchand"] },
  { id: "team",   name: "Activité d'équipe",              cat: "Équipe",         points: 3000, tag: "",             merchant: "[Organisateur F]", inclus: ["Activité pour l'équipe", "Organisation par le marchand"] },
  { id: "tab",    name: "Tablette tactile",               cat: "Équipement",     points: 3500, tag: "",             merchant: "[Boutique A]", inclus: ["Tablette neuve", "Garantie du marchand"] }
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
