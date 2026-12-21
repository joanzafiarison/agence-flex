# Agence Flex — site agence

Site statique (HTML/CSS/JS, sans build) issu du design « Site agence web – refonte ».

## Pages
- `index.html` — accueil : héros (effet d'eau sur le titre), démo live en GIF, projet en vedette, bénéfices, offres, process, contact / réservation d'appel
- `etudes-de-cas.html` — étude de cas publiée (Nickel Chrome) + bénéfices
- `demo-reservation.html` — démo interactive du parcours de réservation Nickel Chrome

## Fichiers
- `css/style.css` — styles partagés (animations d'apparition, fonds peints)
- `js/main.js` — effet d'eau, onglets, choix d'offre, créneaux, envoi des formulaires
- `img/` — logo, GIF de la démo, fonds peinture
- `data/etudes-de-cas.json` — les 4 études de cas (textes accueil + page, couleurs, visuels) ; `publie: true` = affichée
- `components/OngletsProjets.jsx` — barre d'onglets numérotée (React), retirée du site pour l'instant, à brancher sur le JSON

## Mise en ligne (Netlify)
Glisser le dossier sur Netlify ou le pousser sur GitHub. Les formulaires `contact` et `rappel`
utilisent Netlify Forms (activer « Form detection » dans le projet).

## À compléter
- `[VOTRE EMAIL]` / `mailto:contact@exemple.fr`
- Résultat chiffré de l'étude de cas Nickel Chrome
- Jours proposés dans « Réserver un appel » (index.html)
