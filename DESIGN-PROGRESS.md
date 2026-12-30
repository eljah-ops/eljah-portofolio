# Progression — portfolio

## Direction actuelle — « Bleu nuit » — 30 décembre 2026

- Demande d’Elijah, maquette validée. Palette bleu nuit et bleu ciel, inspirée d’un autre portfolio : idées seulement, aucun code repris. Elle remplace la sarcelle et le corail ; l’ancien refus du bleu ne s’applique plus.
- Couleurs : jetons en tête de `styles.css`, deux thèmes. Sombre : fond `#0e1526`, texte `#f1f5f9`, accent `#38bdf8`. Clair : fond `#f6f9ff`, texte `#0e1526`, accent `#0279b8`. `--control` borde les boutons et les champs (3:1 au moins). Les scènes du bureau restent de nuit dans les deux thèmes.
- Accueil : bureau en 3D à droite du titre. Elijah y est une photo détourée (`assets/bureau/elijah.webp`) qui salue. L’avant-bras est un calque à part (`bras.webp` : à gauche la chemise complétée derrière le bras, à droite le bras seul) ; il tourne d’un bloc autour du coude, sans déformation. `elijah.webp` reste la photo d’origine : ne pas modifier son visage. Le bouclier et ses trois couches sont retirés. La photo de « À propos » est retirée aussi, à la demande d’Elijah : la section commence par son titre.
- Grande vue du bureau : tourner (glisser, flèches), zoomer (deux doigts, molette, boutons, + et −), toucher un objet pour aller à sa section. Les mêmes liens sont écrits en bas de la fenêtre.
- Image fixe `assets/bureau/bureau.webp` (et `bureau-640.webp`) : affichée d’abord, avec le même cadrage que la première image 3D. Elle reste sans WebGL, sans JavaScript, en économie de données, après une erreur ou un contexte perdu ; la fenêtre garde alors l’image et les liens. À refaire si la pièce ou la caméra de la carte change.
- Fond : points reliés (`fond.js`), sur les deux pages. L’opacité de `.fond` est plafonnée à 0,3 pour garder 4,5:1 sous les textes. Ne pas la monter sans refaire les mesures.
- Mouvement : la classe `still` sur `<html>` (bouton « Mettre en pause » ou `prefers-reduced-motion`) arrête la pièce, la main et le fond. Tout s’arrête aussi hors écran, onglet caché ou sous une autre fenêtre. Grande vue ouverte : Kira 3D et le fond s’arrêtent.
- Chargement : `motion.js` appelle `o3d.js`, `bureau.js` et les deux images du personnage après la page, au repos, comme `kira3d.js`. La pièce se construit par petites étapes pour ne pas figer la page.
- Barre : flottante, arrondie, repère glissant sur la section lue. Compétences : quatre panneaux compacts, vrais logos (`assets/tech`), nombre de projets calculé depuis les étiquettes.
- Tailles : titre d’accueil 58 px au plus, titres de section 44 px, texte 16 px (valeurs déclarées, affichées à 92 %). Ne pas regonfler.
- Police : IBM Plex Mono locale, graisses 400 et 600. Logo : le « E » en câble, aux couleurs bleu nuit ; `favicon.ico` et `logo-180.png` sont tirés de `logo.svg`.
- Kira, la démonstration des agents, les projets et le guide sans modèle : inchangés.
- Fichiers : `index.html` (français), `site.js` (anglais, thème, projets, navigation), `motion.js` (bureau, démonstration, Kira, pause), `o3d.js` (moteur WebGL), `bureau.js` (pièce), `fond.js`, `kira3d.js`, `chatbot.js`, `styles.css` ; `cercle.html`, `cas.js`, `cas.css` pour l’étude de cas.
- À revoir par Elijah : l’image de partage (`assets/profile/partage.jpg`) garde l’ancienne identité.

# Historique

## Ancienne direction — « Du code jusqu’au câble » — du 25 au 30 décembre 2026

- Remplacée le 30 décembre 2026 par « Bleu nuit ». Palette, accueil au bouclier et fond ci-dessous ne s’appliquent plus.
- Idée : un câble réseau T568B relie tout. Bleu canard (accueil, contact, texte), corail (actions, gaine du câble), vert d’eau très clair (orchestration), et les quatre paires orange, verte, bleue et brune pour ranger les compétences. Remplace le fond étoilé violet adapté d’Abhishekworks et la direction ivoire/cuivre : ne pas y revenir. La première palette jaune, marine et cobalt a été refusée par Elijah.
- Accueil depuis le 25 décembre 2026 : les fils et paires torsadées sont retirés à la demande d’Elijah (trop gros, trop chargé). La photo est un poste protégé par trois couches (pare-feu, chiffrement, accès) ; le trafic sain passe, les intrusions sont bloquées. Titre : « J’orchestre l’IA, du code au réseau ». Une seule idée, des traits fins : ne pas recharger.
- Barre : flottante, arrondie, repère glissant sur la section lue. Compétences : quatre panneaux compacts (icônes de 20 px à côté du nom, réduites deux fois à la demande d’Elijah), vrais logos (`assets/tech`), nombre de projets calculé depuis les étiquettes des projets.
- Tailles réduites à la demande d’Elijah : titre d’accueil 58 px au plus (4vw de 801 à 900 px), titres de section 44 px, texte 16 px (valeurs déclarées, affichées à 92 %). Démonstration et logos : 13 px déclarés au minimum, soit 12 px visibles. Ne pas regonfler.
- Police : IBM Plex Mono (licence OFL, `assets/fonts`), choisie par Elijah le 25 décembre 2026, hébergée localement ; deux graisses, 400 et 600, `size-adjust` 92 %. Bricolage Grotesque est retirée.
- Logo : un « E » dessiné comme un câble à trois brins, dont un se branche (`assets/logo/logo.svg`). La photo ne sert plus de favicon.
- Compagnon : Kira, robot blanc à visière sombre et yeux cyan, remplace Jack à la demande d’Elijah (25 décembre 2026). Dessin original en SVG, inspiré de l’image qu’il a fournie. Ne pas revenir à l’ancien robot corail.
- Plus d’appel à Google Fonts.
- Références ouvertes le 25 décembre 2026 : brittanychiang.com (clarté du profil et des projets), bruno-simon.com (fond qui réagit), joshwcomeau.com (personnage et illustration), rauno.me (grand titre, couleur franche). Awwwards répondait par une erreur 502. Principes retenus, aucun code ni visuel repris.
- Vivant : `motion.js` dessine le fond et le câble (les paires vibrent sous le curseur), fait avancer le graphe des agents avec le défilement (Telegram → Cherif → Sofia et Ibrahima → QA → correction → pull request → Elijah) et anime Kira, le compagnon. Bouton de pause sur l’accueil ; tout s’arrête avec `prefers-reduced-motion` ; la page reste complète sans script.
- Fichiers : `index.html` (contenu français), `site.js` (anglais, thème, projets, navigation), `motion.js`, `chatbot.js`, une seule feuille `styles.css`. `tools/make-cable.py` régénère le câble statique et les paires.
- Projets ajoutés depuis GitHub : Équipe d’agents Artist, Cercle, site de l’école Al Hidaya, Face Studio, calculateur de moyenne. Textes tirés des README, statuts compris.
- Le guide répond toujours avec des réponses prédéfinies ; aucun modèle n’est appelé.

## Version anglaise, téléphone et clavier — 25 décembre 2026

- Anglais : le projet Artist et trois formations sont traduits ; « resume » est la seule graphie affichée.
- Kira : les cinq questions de la FAQ mènent à leur réponse en français et en anglais, y compris « What are your rates? ». Espace insécable avant « : » et « ? » en français.
- Navigation rapide : un projet se retrouve par ses autres noms (`data-aliases`), donc dans les deux langues.
- Téléphone : Kira descend de 61 px pendant la lecture pour laisser la légende libre ; numéro et lien « UI/UX » plus faciles à toucher.
- Clavier : le menu mobile se ferme quand le focus quitte le menu et son bouton.

## Kira remplace Jack — 25 décembre 2026

- Nouveau nom et nouveau dessin partout : page, bulle, guide, `CHATBOT.md`. L’image fournie n’est pas dans le dépôt, sa licence est inconnue.
- Le regard part du centre du visage, quelle que soit la taille affichée.

## Contour de focus et boutons d’accueil — 25 décembre 2026

- Clavier : contour blanc sur la barre, l’accueil et les fonds bleu canard ; double anneau blanc et foncé autour du lien d’évitement ; liseré foncé autour de Jack, contour foncé dans sa bulle.
- Sous 412 px, les boutons `.hero-actions` sont resserrés (marges de 12 px, texte de 15 px).

## Passage à IBM Plex Mono — 25 décembre 2026

- Police remplacée sur l’accueil et l’étude de cas Cercle ; tailles et espacements ajustés à la chasse fixe.
- Démonstration : libellés agrandis sur petits écrans et de 1021 à 1280 px ; place gagnée sur les icônes et les marges.
- Accessibilité : les textes alternatifs des images de projets suivent la langue, galerie comprise.
- Limite connue : sur un écran de 320 × 568 px, les nœuds de la démonstration se chevauchent encore, comme avant ce passage.

## Favicon portrait

- Sofia : portrait rapproché, cadre violet, fond nuit, sans texte pour la lisibilité en onglet.
- Production : skill imagegen, outil intégré, photo locale comme cible. Prompt : préserver l'identité, recadrer visage/casquette, fond #080518, bordure #a970ef, icône carrée sans lettres. Image source générée conservée, copie dans assets/profile/favicon-elijah-master.png.
- Ibrahima : exports PNG 32, 180 et 192 px par tools/export-favicon.ps1 ; ancien favicon SVG remplacé dans index.html ; icône Apple ajoutée.
- Cherif : fichiers exportés présents, aperçu 192 px inspecté, git diff --check réussi. Aucun déploiement.

## Adaptation Abhishekworks — 15 novembre 2026

- Sofia : référence visitée dans le navigateur via portfolios.anav.dev puis www.abhishekworks.com. Observations : introduction étoilée, navigation vitrée, fond nuit/violet, nom manuscrit, métier tapé/effacé, mosaïque inclinée et animée, présentations de projets sur fond sombre. La direction ivoire/cuivre est remplacée.
- Ibrahima : reference-design.css et reference-motion.js créés ; CSS professional.css retiré du chargement (fichier conservé). Données, captures, CV et contacts d'Elijah conservés. Aucun témoignage, employeur, chiffre d'activité ou avatar d'Abhishek repris. Mouvements recréés en CSS/JavaScript local : pas de code source du site copié. Architecture monopage conservée plutôt que les routes séparées de la référence.
- Accessibilité : pause explicite de la mosaïque/étoiles/texte animé ; prefers-reduced-motion ; texte métier accessible sans lecture lettre par lettre ; introduction courte et bouton pour passer.
- Cherif / preuves : aperçu HTTP sur 127.0.0.1:8765 accessible. Accueil observé desktop et 390×844, pas de débordement horizontal mesuré. Menu mobile FR/EN testé ; titres traduits. Cockpit ouvert et réponse Momentum vérifiée. Galerie Sama CV puis VoteNow vérifiée en interface. Pause des trois colonnes confirmée via styles calculés.
- Bugs corrigés pendant la recette : second accès à .proj-preview absent sur Momentum ; ancien style masquant le libellé du lanceur ; cache des scripts corrigés ; ancrage de défilement du hero. Nouveau chargement versionné et absence d'erreurs console pour les ressources versionnées lors du contrôle bilingue.
- Tests : 13 tests du moteur réussis, syntaxe des scripts contrôlée, git diff --check réussi. Capture : C:/Users/eljah/.codex/visualizations/2026/11/15/01a1e066-929f-7e01-8eea-c732953a6b11/portfolio-reference.jpg.
- Limites : adaptation des effets observés, pas une duplication pixel pour pixel de toutes les pages et scènes 3D. Test mobile par viewport, pas sur téléphone physique. Police distante Google Fonts avec repli local. Aucun déploiement. Serveur local uniquement.

## Direction professionnelle — 15 novembre 2026

- Objectif / Sofia : portfolio destiné aux recruteurs et clients au Sénégal et à distance. Pas de classement national revendiqué. Direction retenue : éditorial ivoire/encre/cuivre, portrait, projets en premier, contact direct. Alternative plus animée écartée pour préserver la lisibilité.
- Compétence appliquée : design-uiux-frontend. Artist UX Analyzer, Artist Testeur et Cléa inspectés ; leurs campagnes complètes (issues GitHub / SaaS / playbooks) ne sont pas activées pour cette intégration ciblée.
- Architecture / Ibrahima : site statique conservé, professional.css pour les tokens et dispositions, professional.js pour l'ordre des contenus et les traductions via l'événement existant. Aucun service, dépendance ou secret ajouté.
- Réalisé : identité Dakar, accroche orientée produits, Sama CV mis en avant, portrait au repos avec commandes conservées, liste technique fixe, sections IA/Momentum bilingues, liens CV harmonisés vers le document Full Stack existant.
- Correction de code : la fiche Momentum n'a pas de capture ; project-explorer.js ignore son bouton absent et l'exclut des images de galerie. La recherche rapide peut conduire à sa fiche sans demander une image inexistante.
- Preuves / Cherif : 13 tests de conversation réussis, vérifications syntaxiques professional.js et project-explorer.js réussies, git diff --check réussi, aucune ressource locale manquante détectée dans index.html. Contrastes calculés texte/fond : 14,29:1 ; secondaire : 6,49:1 ; cuivre : 5,96:1 ; cuivre/surface : 5,42:1 ; accent sombre : 9,24:1.
- Limite : observation de l'onglet file:// refusée par la politique du navigateur. Aucun contournement. Le rendu desktop/mobile, le clavier et les parcours de galerie restent à vérifier visuellement sur une prévisualisation autorisée. La consultation Coolors a retourné HTTP 403 ; palette choisie localement et contrastes calculés.
- Agent Live : absence signalée précédemment, journal local maintenu. Aucun déploiement ni publication. Prochaine étape : recette visuelle sur URL de prévisualisation autorisée.

## Révision du cockpit après retour utilisateur

- Sofia : reprise de l'apparence, de la disposition et des accès aux réponses ; panneau à droite, une colonne, trois entrées ciblées.
- Ibrahima : styles dans cockpit.css, raccourcis profil/Momentum/IA, agrandissement et remise à zéro accessibles, sujet IA reconnu par le moteur. Correction des alias VoteNow auparavant dépendants de l'ordre des projets.
- Cherif : syntaxe JavaScript valide, 13 tests réussis, git diff --check réussi. Pas de vérification visuelle dans le navigateur effectuée ; prochaine étape : examiner le rendu mobile et desktop avec l'utilisateur.
- Aucun déploiement. Rôles tenus dans la session, sans agents séparés.

- Sofia : cadrage validé par la demande utilisateur — IA, automatisation, Docker, Momentum en développement, cockpit compact. Phrase éditoriale intégrée sans statistiques inventées.
- Ibrahima (profil de travail tenu dans cette session) : section IA, fiche Momentum et styles du cockpit ajoutés. Modifications préexistantes de index.html conservées.
- Preuves : index.html, studio.css. L'assistant reste un guide local ; aucune connexion à un modèle n'est revendiquée. Momentum ne présente pas de fausse capture ou de démonstration publique.
- Blocage : lanceur Agent Live absent au chemin fourni. Suivi local utilisé.
- Cherif : vérification syntaxique et tests du moteur de conversation ; validation visuelle et traductions des nouveaux textes restant à compléter.

## 25 décembre 2026 — Étude de cas et page allégée (branche `claude/etude-de-cas`)

- `cercle.html` (FR/EN) : problème, rôles, cycle réel pas à pas, choix, trois difficultés, résultat, limites. Faits tirés du dépôt `stellar-tontine` (`PROGRESS.md`, `docs/QA-*.md`, `docs/USDC-CYCLE.md`, `docs/AUDIT-INTERNE.md`). Le rôle d'Elijah est « Superviseur », avec Mohamed Bakhoum ; le code est attribué aux agents.
- Accueil : six projets visibles, quatre repliés derrière un bouton. Un filtre, un logo, l'assistant ou un lien direct les rouvre ; sans JavaScript, tout reste visible. Momentum retiré : ni image, ni lien.
- Loisirs : bande de quatre vignettes. L'image de Naruto, sans licence libre, est remplacée par un dessin original.
- Avis : textes inchangés, mise en page resserrée. De nouveaux textes sont à demander aux auteurs.

## 28 décembre 2026 — Le guide de Kira reste entier

- Après deux ou trois questions, la fenêtre du guide défilait elle-même : l'en-tête et la croix sortaient de l'écran. `.chat-scroll` devient le repère de ses textes masqués (`position:relative`).
- Mieux comprendre les questions simples (téléphone, ville, école) : refusé par QA après deux tours, non publié. Travail gardé sur la branche `claude/kira-comprehension`.

## 28 décembre 2026 — Kira en 3D

- Demande d'Elijah, maquette validée : `kira3d.js` dessine Kira dans un shader WebGL, sans bibliothèque ni image. Même place, même bouton ; matières éclaircies pour rester aussi claires que le dessin en petit.
- Le dessin SVG s'affiche d'abord et reste la version de secours : pas de WebGL, mouvement réduit, pause, économie de données, contexte perdu, appareil trop lent. L'en-tête du guide le garde toujours.
- Chargement après la page, au repos. Une seule boucle : 30 images par seconde, 60 en interaction, arrêtée en pause, onglet caché ou dialogue ouvert. En pause, une image fixe.
- Elle salue avec la première bulle, puis saute avec les suivantes.

## 28 décembre 2026 — Kira souhaite la bienvenue à voix haute

- Choix d'Elijah : un bouton « Écouter » dans la bulle d'accueil, jamais de son automatique. Le texte affiché et le texte lu sont les mêmes, en français et en anglais.
- Voix installée sur l'appareil seulement, donc aucun fichier ni appel réseau. Sans voix dans la langue affichée, le bouton n'apparaît pas.
- La bulle attend la fin de la lecture et le départ du focus clavier. La voix s'arrête avec le bouton, la croix, une fenêtre ouverte, le changement de langue, un onglet caché ou la page quittée.
- Kira 3D salue et bouge la bouche pendant la lecture, sauf en pause ou en mouvement réduit.
