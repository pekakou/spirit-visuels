# SPIRIT Cadeaux — prototype du site

Prototype navigable de la plateforme cadeaux incentive (points, budget fermé, délai de 2 semaines, remplacement en cas de rupture). Il reprend la maquette et le barème du catalogue BDU.

**État : version de test, rien n'est en ligne.**

## Lancer en local

```
cd cadeaux
python3 -m http.server 8123
```

Ouvrir http://127.0.0.1:8123/ (espace bénéficiaire) et http://127.0.0.1:8123/#/admin (administration).

## Ce qui est réel et ce qui est simulé

| Élément | État |
| --- | --- |
| Parcours bénéficiaire (connexion, catalogue, favoris, panier, fiche, commande, suivi, choix de remplacement) | Fonctionnel |
| Débit, écart de prix et recréditation des points | Fonctionnel, règles du cahier des charges |
| Espace administrateur (transmettre, rupture, expédition, livraison) | Fonctionnel |
| Données (solde, commandes) | Simulées, conservées dans le navigateur (`localStorage`) |
| Connexion par SMS | Simulée : tout numéro à 10 chiffres et tout code à 6 chiffres passent |
| Espace administrateur | Non protégé (prototype) |
| Catalogue, marchands, entreprise, dates | Exemples entre crochets à remplacer |
| Photos des articles | Emplacements vides |

## Pour passer en production (à décider)

Base de données et API (comptes, ledger de points, commandes), vraie authentification par SMS, protection de l'administration, messages automatiques, hébergement, sauvegardes.

## Tests

Avec le serveur lancé : `node tests/parcours.test.js` (Playwright, mobile et ordinateur, 36 contrôles).
