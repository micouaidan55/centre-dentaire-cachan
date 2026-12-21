# Site du Centre dentaire de Cachan

Site d'une page, sans serveur : `index.html`, `styles.css`, `site.js`, `chatbot.js`, `donnees.js`.

## Modifier le contenu
Les fiches de la rubrique « Comprendre les soins » sont dans **`guide-soins.js`** (une fiche par soin : de quoi il s'agit, déroulement, après le soin, remboursement).
Tout est dans **`donnees.js`** : adresse, téléphone, lien Doctolib, horaires, équipe, soins, tarifs, questions fréquentes.
La page et le chatbot se mettent à jour tout seuls.

## Sources des informations (relevées le 21/12/2026)
- Fiche Doctolib du centre : adresse, horaires, équipe de 6, spécialités, paiement, accès.
- acceslibre.beta.gouv.fr : coordonnées GPS, entrée de plain-pied, toilettes adaptées.
- lemedecin.fr : consultation 23 €, détartrage 28 € à 43 €.

## À faire valider par le centre avant la mise en ligne
- [ ] Tarifs : valeurs provisoires, à remplacer entièrement par la grille du centre
- [ ] Rôle de chaque praticien (repris de la présentation Doctolib)
- [ ] Accord du centre et des praticiens pour publier leurs noms et photos
- [ ] Faire relire les fiches du guide des soins par un praticien
- [ ] Mentions légales (éditeur, RPPS, Ordre, hébergeur)

## Photos à déposer dans `images/`
| Fichier | Contenu conseillé |
|---|---|
| `salle-de-soin.jpg` | grande photo de l'accueil (format portrait) |
| `accueil.jpg` | petite photo (salle d'attente, façade) |
| `equipe-aidan.jpg`, `equipe-fernandez.jpg`, `equipe-madjlessi.jpg`, `equipe-dran.jpg`, `equipe-berrebi.jpg`, `equipe-jami.jpg` | portraits carrés |

Photos récupérées sur la fiche Doctolib du centre le 21/12/2026, avec l'accord des praticiens (le Dr Madjlessi n'a pas de photo : ajouter `equipe-madjlessi.jpg`). `facade.jpg` s'affiche dans Infos pratiques.

Tant qu'une photo manque, un fond coloré (ou les initiales du praticien) la remplace.

## Voir le site en local
```bash
npx http-server -p 8590
```
puis ouvrir http://localhost:8590

## Mettre en ligne
Hébergement statique gratuit possible : Netlify, Vercel, GitHub Pages ou Render (Static Site).

## Langues

Le site existe en français, anglais, espagnol, portugais, ukrainien et arabe (de droite à gauche).
- Sélecteur en haut de page ; lien direct possible : `?lang=en`, `?lang=es`, `?lang=pt`, `?lang=uk`, `?lang=ar`.
- Textes de l'interface et du chatbot : `lang/fr.js` (référence) et `lang/xx.js` pour chaque langue.
- Contenus traduits (soins, tarifs, FAQ, fiches du guide) : partie `contenu` de chaque `lang/xx.js`.
- **Quand un texte change en français (donnees.js, guide-soins.js, lang/fr.js), il faut aussi le changer dans les 5 autres fichiers** (en particulier les vrais tarifs).
- Traductions faites par IA : à faire relire par une personne qui parle la langue, surtout les fiches médicales.
