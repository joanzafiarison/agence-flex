# Agence Zébu — site agence

Site statique (HTML/CSS/JS, sans build) issu du design « Site agence web – refonte ».

## Pages
- `index.html` — accueil : héros (effet d'eau sur le titre), démo live en GIF, projet en vedette, bénéfices, offres, process, contact / réservation d'appel
- `etudes-de-cas.html` — étude de cas publiée (Nickel Chrome) + bénéfices
- `demo-reservation.html` — démo interactive du parcours de réservation Nickel Chrome

## Fichiers
- `css/style.css` — styles partagés (animations d'apparition, fonds peints)
- `js/main.js` — effet d'eau, onglets, choix d'offre, créneaux, envoi des formulaires
- `img/` — logo, vidéo de la démo (MP4), fonds peinture (WebP + JPG), image de partage, icônes
- `data/etudes-de-cas.json` — les 4 études de cas (textes accueil + page, couleurs, visuels) ; `publie: true` = affichée
- `netlify/functions/submission-created.js` — envoi des emails des formulaires (Brevo)
- `netlify.toml` — configuration Netlify
- `components/OngletsProjets.jsx` — barre d'onglets numérotée (React), retirée du site pour l'instant, à brancher sur le JSON

## SEO
- Domaine : https://agence-zebu.fr (balises canonical, Open Graph, sitemap)
- `robots.txt`, `sitemap.xml` (à soumettre dans Google Search Console)
- Données structurées `ProfessionalService` dans `index.html`
- Aperçu de partage : `img/og-image.jpg` (1200×630) ; icônes : `favicon.ico`, `apple-touch-icon.png`
- `demo-reservation.html` est en `noindex`

## Mise en ligne (Netlify)
Glisser le dossier sur Netlify ou le pousser sur GitHub. Les formulaires `contact` et `rappel`
utilisent Netlify Forms (activer « Form detection » dans le projet).

## Envoi des emails (formulaires)
À chaque envoi d'un formulaire, Netlify déclenche `netlify/functions/submission-created.js`, qui envoie via Brevo :
1. la demande à l'agence (réponse directe au client possible si il a laissé son email) ;
2. un email de confirmation au client s'il a renseigné son email.

À configurer dans Netlify › Project configuration › Environment variables :
- `BREVO_API_KEY` : clé API Brevo (SMTP & API › API Keys)
- `MAIL_FROM` : adresse expéditrice validée dans Brevo (Senders)
- `MAIL_TO` : boîte qui reçoit les demandes
- `MAIL_FROM_NAME` (facultatif) : nom affiché, « Agence Zébu » par défaut

Les envois apparaissent aussi dans Netlify › Forms. Les erreurs d'envoi sont dans les logs de la fonction.

## À compléter
- Résultat chiffré de l'étude de cas Nickel Chrome
- Jours proposés dans « Réserver un appel » (index.html)
