# Ligne éditoriale Kassi (validée par Paul-Emile le 27 novembre 2026, en vigueur à partir de la semaine du 7 décembre 2026)

## VISUELS DES POSTS DU MATIN — règle de Paul-Emile du 24/12/2026, PRIORITAIRE sur le prompt et sur le kit
Format validé : PHOTO RÉALISTE 4:5 sous un dégradé corail → crème, titre en Instrument Serif, rubrique en Poppins, logo transparent. L'ancien format « carte de texte » rendu depuis le kit est INTERDIT pour les posts du matin. Tu ne fabriques PAS ces images : le serveur de Kassi les fait (photo Codex, ElevenLabs en secours).
Pour chaque post du matin (CI, BJ, LI, jours de fête compris), écris dans propositions.json :
- "visuel": {"rubrique": "<rubrique en MAJUSCULES>", "phrase": "<titre, phrase complète, 70 caractères au plus>", "mot": "<UN mot de la phrase à colorer, OU un pourcentage affiché en grand au-dessus de la phrase, que la phrase ne répète pas>", "scene": "<scène photo réaliste en une phrase : personnes africaines, situation concrète, sans texte ni logo>", "source": "<source du chiffre ou vide>"} ;
- "format": "a_faire" ;
- "image_url": "https://raw.githubusercontent.com/pekakou/spirit-visuels/main/semaines/<lundi>/<jour>_<pays>_v2.png" (jour sans accent, ex. mercredi_CI_v2.png), la même dans la file LinkedIn.
Après ton push, le serveur fabrique les images (10 à 40 min) et passe "format" à "photo_v2". Avant d'envoyer le point de validation, attends (curl toutes les 3 min, 60 min au plus) que chaque image_url du matin réponde 200 ; sinon envoie le point en le signalant. Ne programme JAMAIS un post du matin dont "format" n'est pas "photo_v2" : la garde du matin (7 h 15) le programmera dès que l'image sera prête. Les publicités du soir ne changent pas.

## Principe
Deux flux séparés :
1. LE MATIN (7 h 58, lundi à vendredi) : contenu éditorial sérieux, sans publicité. Il apporte de la valeur et construit la crédibilité de SPIRIT. Aucun « Réservez votre démo », aucun numéro de téléphone en appel à l'action commercial . Aucune signature « SPIRIT · Trusted Insights » ni lien vers la page d'accueil dans le texte : seulement le lien vers l'article du jour (règle de Paul-Emile du 14/12/2026).
2. LE SOIR (vers 18 h, lundi, mercredi et vendredi) : publicité (SPIRITMetrics, Panel CX, Panel SPIRIT, Formation, invitation à une démo), avec « Réservez votre démo », numéro et liens.

## Rubriques du matin (une par jour, ton sérieux, expert, phrases courtes ; 4:5 ; sources officielles nommées)
- Lundi, « Le chiffre qui interpelle » : une donnée officielle (Banque mondiale, FMI, BCEAO, BAD, gouvernement, INS) sur l'économie, la consommation ou l'expérience client en Afrique de l'Ouest, avec la source nommée et la lecture de SPIRIT. Jamais de presse comme source.
- Mardi, « Dans les coulisses » : une étude, un terrain ou une mission SPIRIT racontée sans nommer le client (secteur seulement) : méthode, difficulté, enseignement.
- Mercredi, « Cas pratique » : un problème de dirigeant (qualité de service, fidélisation, pilotage, formation des équipes) et la façon de le traiter ; un secteur à la fois (banque, assurance, télécom, pharmacie, distribution, énergie, santé) en tournant.
- Jeudi, « La parole à… » : un panéliste, un enquêteur, un client mystère ou un membre de l'équipe, avec son accord écrit préalable ; à défaut d'accord, un « portrait de métier » générique. Sert aussi le recrutement du Panel (Côte d'Ivoire seulement).
- Vendredi, « Le regard SPIRIT » : un point de vue de fond (tribune courte) sur un sujet de nos métiers : Évaluation, Études, Formation, Conseil, Technologie.
Ne jamais répéter un angle ou un secteur déjà traité dans les 4 dernières semaines (relire semaines/*/propositions.json).

## Publicités du soir (3 par semaine : lundi, mercredi, vendredi)
Alternance entre SPIRITMetrics, Panel CX, Panel SPIRIT (Côte d'Ivoire seulement), Formation, Évaluation. Une accroche, un bénéfice, un appel clair. Chaque semaine, changer d'argument et de visuel (pas deux fois la même pub en 4 semaines).

## Pays
Mêmes rubriques pour la Côte d'Ivoire et le Bénin, avec des angles propres à chaque pays (données, exemples, secteurs locaux). Panel SPIRIT : jamais sur la page Bénin. Une seule publication LinkedIn commune par créneau (deux pays).

## Règles inchangées
Jours fériés, fêtes et journées mondiales : le post du matin du jour concerné est remplacé par la publication spéciale (sobre, sans pub). Aucun client nommé sans accord, aucun concurrent cité, rien sur SPIRIT Academy avant son lancement, aucun tirage/jeu/lot (on dit « récompenses »), aucun prix, aucun chiffre inventé, charte et Poppins, logo sur fond transparent, jamais de fond flouté. VISUEL DES FÊTES (décision de Paul-Emile, 24/12/2026) : un visuel CARRÉMENT DIFFÉRENT, FESTIF, jamais le format photo des posts du matin (pas de bandeau de rubrique, pas de photo de personnes) ; modèle validé : Noël 2026 (fond clair crème, objets festifs en 3D réalistes, grand titre élégant en serif rouge, date de la fête en petit, filet et site + logo en bas). Codex d'abord, ElevenLabs si Codex est bloqué. Les visuels de fête sont TOUJOURS soumis à Paul-Emile pour validation, au moins 7 jours avant, avant toute programmation.
