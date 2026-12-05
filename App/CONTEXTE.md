# CONTEXTE — CongoLibs Expo

> Document de reprise pour les prochains agents. À mettre à jour après chaque étape notable, décision UX, découverte API ou vérification. Dernière mise à jour : 2026-12-05.

## Mission et limites

Dépôt local : `/home/ubuntu/projects/Congo_libs`, branche `main`. Le périmètre de modification autorisé est uniquement `/home/ubuntu/projects/Congo_libs/App/`. Ne pas modifier les autres dossiers du dépôt ni la branche `backend`. Référence backend : [Swagger](https://ledevfreelance.pythonanywhere.com/api/docs/) et [schéma OpenAPI live](https://ledevfreelance.pythonanywhere.com/api/schema/?format=json). Aucun fichier backend n’a été modifié. Le 3 décembre 2026, l’utilisateur a explicitement demandé le push des travaux existants dans `App/`; le commit et son résultat sont consignés à la fin de ce fichier.

L’application cible Expo SDK 57, iOS et Web, en JavaScript uniquement. Aucun hébergement Web ni envoi vers l’App Store ou le Play Store n’est demandé. Le croquis fourni reste la référence visuelle : palette verte, lecture mobile, hiérarchie nette et cartes simples. Le nombre d’étapes et les textes du onboarding doivent rester préservés, sauf demande explicite.

## Architecture UI et dépendances

Le client se trouve dans `App/`: Expo `~57.0.24`, React Native `0.86.3`, React `19.2.3`, Expo Router `~57.0.22`. Les écrans sont en `.js`, sans TypeScript. `react-native-paper@5.15.5` est la bibliothèque d’interface. `app/_layout.js` place l’application sous `PaperProvider` et `SafeAreaProvider`; `src/constants/paperTheme.js` configure Material 3, Poppins et la palette partagée de `src/constants/themes.js`. Les écrans principaux sont harmonisés avec Paper.

Les icônes Lucide ont été remplacées par `MaterialCommunityIcons` de `@expo/vector-icons`; la dépendance Lucide a été désinstallée. L’export Web inclut la police MaterialCommunityIcons; garder l’empreinte du bundle à l’esprit. Le plugin Babel d’optimisation Paper est activé en production.

`app.json` conserve le slug `congolibs`, le scheme `congolibs` et l’ID EAS `133a5ac9-846a-4de0-a7f5-30132b757ea2`. L’identifiant iOS configuré reste `com.anonymous.congolibs`; il faudra le confirmer avant un build de distribution. Les profils EAS `development`, `preview`, `ios-simulator`, `ios-internal` et `production` sont conservés. Aucun build natif n’a été lancé.

## État UI et parcours déjà connus

La refonte Paper couvre accueil, bibliothèque, découverte, ajout, profil, connexion, inscription, réinitialisation, onboarding, détail, lecteur, WebView, recherche, réglages, notifications, aide, édition de profil et composants partagés. L’en-tête partagé utilise Paper Appbar et ne montre pas de compteur fictif.

Les trois visuels de onboarding sont des illustrations originales PNG transparentes dans `assets/onboarding/` : `onboarding-library.png`, `onboarding-search-download.png` et `onboarding-everywhere.png`. Les étapes et leurs textes sont conservés. Le texte de la troisième étape affirme encore que favoris et téléchargements suivent l’utilisateur sur tous ses appareils; le backend actuel ne documente pas cette synchronisation et il faudra corriger cette affirmation lors d’une révision éditoriale autorisée.

Accueil, bibliothèque et recherche chargent `GET /api/v1/documents/`; les filtres de titre/type sont locaux, car OpenAPI ne déclare pas ces paramètres. Découverte est éditoriale. Notifications et Ajouter indiquent clairement qu’aucun flux ou endpoint correspondant n’est relié. Favoris est local. Les lecteurs et WebView gardent les paramètres existants (`url`, `driveId`, `file`), mais les intégrations fichiers/PDF restent à valider sur appareils cibles.

## Couverture API — état du 1er décembre 2026

Le schéma live OpenAPI 3.0.3 / API 1.0.0 expose **44 chemins, 66 opérations HTTP**. La majorité des routes utilise `/api/v1`; les opérations mobiles utilisent `/api/mobile`. `tokenAuth` correspond à `Authorization: Token <jeton>`. Les fonctions de service sont dans `src/services/api/congolibsAPI.js` et `src/services/api/extendedAPI.js`.

Parcours UI nouvellement raccordés : inscription e-mail via `/users/auth/registration/`, vérification `/users/auth/registration/verify-email/` avec `{key}`, renvoi `/users/auth/registration/resend-email/` avec `{email}`, confirmation de reset `/users/auth/password/reset/confirm/` avec `{uid, token, new_password1, new_password2}`, mise à jour du profil par `PATCH /users/auth/user/`, et historique `GET /documents/telechargements/`. Le reset initial envoie `{email}` à `/users/auth/password/reset/`. Le changement de mot de passe connecté utilise déjà `/users/auth/password/change/`. Les opérations de formulaire affichent les retours via les toasts; l’édition du profil garde l’e-mail non modifiable.

`extendedAPI.js` expose également des fonctions pour les chemins de catalogue et leurs méthodes `GET/POST/PUT/PATCH/DELETE`, les routes admin, les alias auth et les opérations mobile spécialisées. Les wrappers mobiles couvrent en particulier l’enregistrement appareil, l’attribution de licence, le signalement de capture d’écran et le renouvellement. Ils n’ont pas tous d’écran ou de déclencheur UI. Ne pas confondre la présence d’un wrapper avec une opération testée sur backend. L’inventaire des 44 chemins et méthodes se trouve dans `API_DOC.md`.

Certaines routes mobiles et admin n’ont pas de `requestBody` ou de schémas de réponse OpenAPI. Les wrappers acceptent un corps générique ou facultatif quand le schéma ne le décrit pas; aucun paramètre ou résultat ne doit être inventé. Les routes d’administration sont couvertes côté service mais ne font pas partie du parcours utilisateur.

Le téléchargement est implémenté sur `GET /api/mobile/documents/{document_id}/download/` avec jeton `Token` et ID UUID. OpenAPI ne précise pas le média ou corps retourné; l’app enregistre la réponse binaire en PDF. Si le GET renvoie une erreur contenant la clé `license`, le client tente une fois un `POST` sans corps sur `/api/mobile/documents/{document_id}/license/`, puis retente une fois le téléchargement. Cette tentative best-effort s’appuie sur les noms de route : le serveur ne documente ni corps, ni réponse, ni consentement ou sémantique, et le flux n’a pas été testé contre l’API réelle. Ne pas présenter le problème comme résolu avant de récupérer la valeur d’erreur et de confirmer le comportement du serveur.

## Diagnostic des logs utilisateur et changements de cette reprise

Le fichier joint du 1er décembre montre un GET catalogue qui échoue côté Web sous statut « réseau », puis des réponses HTTP 400 de téléchargement contenant un objet JSON dont la seule clé affichée est `license`. La valeur exacte n’apparaît pas dans le log joint. Ce n’est donc pas un rejet d’authentification 401; le service attend probablement une condition liée à la licence, mais la règle précise n’est pas décrite dans l’OpenAPI. La reprise courante a ajouté une tentative conditionnelle `POST` sans corps, suivie d’un unique nouvel essai GET; ce comportement est best-effort et non validé contre l’API. Aucun appel d’écriture n’a été envoyé au backend durant cette reprise.

Le client de téléchargement a été ajusté pour afficher les erreurs de validation par champ, afin qu’un message `license` ne soit plus remplacé par le texte générique « Erreur HTTP 400 ». Les erreurs API interceptées utilisent désormais le logger non fatal; les erreurs gérées de lecture/téléchargement sont affichées par Snackbar sans `console.error` susceptible de provoquer un overlay rouge en développement.

Un GET public en lecture seule sur `/api/v1/documents/` avec origine `http://localhost:8081` répond HTTP 200 sans en-tête `Access-Control-Allow-Origin`. Le statut réseau du navigateur est donc compatible avec CORS; sa correction nécessite un changement backend. Ne pas tenter de contournement client. Ce test ne reproduit pas nécessairement l’origine et le réseau de l’utilisateur.

## Vérifications, risques et état Git

Vérifications historiques avant l’intégration courante : `npx expo install --check`, `npx expo-doctor@latest` (21/21), `npm run build:web`, analyse Babel des fichiers JavaScript, validation des icônes et `git diff --check` passaient. L’export Web précédent écrivait dans `dist/`; pour les nouvelles vérifications, utiliser un dossier sous `/tmp` afin de ne pas ajouter de sortie générée dans le projet.

État relevé le 1er décembre 2026 : branche `main`. Les changements locaux de l’intégration concernent uniquement `App/`; ils ne sont pas commités ni poussés. Ils comprennent les parcours email/reset/profil/historique, `extendedAPI.js`, l’export de `persistTokenFrom` nécessaire à l’auth standard, les diagnostics du détail document et les mises à jour de ce fichier ainsi que `API_DOC.md`. Refaire `git status --short`, `git diff --check` et l’export Web avant toute conclusion. Ne pas prétendre que le téléchargement, l’auth réelle ou l’intégration mobile ont été validés sans test autorisé avec compte.

Limites persistantes : CORS Web côté backend; corps/réponses absents pour plusieurs routes mobiles et admin; contrat de licence non précisé; aucune session réelle ou requête authentifiée n’a été testée pendant cette reprise; lecteur natif, partage système et build natif restent à valider. Le changement de mot de passe utilise les deux champs requis par OpenAPI, limités à 128 caractères; le HTTP 500 signalé n’est pas diagnostiquable côté client sans corps de réponse détaillé ou journaux serveur.


## Vérifications complémentaires — 3 décembre 2026

Le schéma OpenAPI live a été relu avant intervention : `POST /api/v1/users/auth/password/change/` requiert `{new_password1, new_password2}`, utilise `tokenAuth` ou `cookieAuth` et limite les champs à 128 caractères. Le formulaire transmet ces champs et applique cette limite, ce qui ne résout pas le HTTP 500 signalé. Le schéma des routes mobiles `/api/mobile/documents/{document_id}/license/` et `/download/` expose respectivement un `POST` et un `GET` authentifiés, sans décrire corps, réponse ni sémantique de licence.

Test public en lecture seule sur `GET https://ledevfreelance.pythonanywhere.com/api/v1/documents/` avec `Origin: http://localhost:8081` : HTTP 200, mais aucun en-tête `Access-Control-Allow-Origin`. Cela confirme l’observation côté serveur; une page Web ne peut pas corriger le CORS du backend depuis le navigateur.

Références live : [schéma OpenAPI](https://ledevfreelance.pythonanywhere.com/api/schema/?format=json) et [Swagger](https://ledevfreelance.pythonanywhere.com/api/docs/). Aucun appel d’écriture n’a été envoyé durant ces vérifications.


## Dernière passe — 3 décembre 2026

L’accueil et la bibliothèque ont été épurés en conservant les routes du catalogue et les filtres déjà utilisés. La recherche affiche maintenant un champ directement filtrant, des puces de catégories et une liste verticale compacte (`DocumentListItem`). Les cartes du catalogue n’utilisent plus de couleurs de jaquette pseudo-aléatoires. Le centre de notifications reste un état vide honnête, sans données de démonstration, car aucune route de notifications n’est documentée. L’en-tête partagé affiche la marque et garde l’accès aux notifications; les onglets Profil et Découverte ainsi que le menu d’ajout restent déclarés dans le layout.

Le formulaire de changement de mot de passe limite désormais chaque champ à 128 caractères. `API_DOC.md` et ce contexte précisent que le corps est conforme au schéma, mais que l’erreur 500 nécessite les journaux ou le détail de réponse serveur. Ils documentent aussi la tentative conditionnelle de licence comme non validée et le test CORS public.

Validation : l’export `expo export --platform web --output-dir /tmp/congolibs-web-export` a réussi depuis `App/` (bundle Web généré); `git diff --check` a réussi. Les changements et fichiers non suivis observés sont tous dans `App/`. Branche `main`, sans commit ni push; aucun appel API d’écriture n’a été envoyé. L’export Web ne valide pas le comportement d’authentification mobile, le contrat réel de licence, le lecteur natif ou la correction CORS côté serveur.


## Diagnostic backend ciblé — 3 décembre 2026

Nouveau test CORS en lecture seule sur `/api/v1/documents/` avec `Origin: http://localhost:8081` : le `GET` répond `200`, mais sans `Access-Control-Allow-Origin`. Une prérequête `OPTIONS` pour `GET` avec les en-têtes demandés `authorization,content-type` répond aussi `200`, mais sans `Access-Control-Allow-Origin`, `Access-Control-Allow-Methods` ni `Access-Control-Allow-Headers`. C’est insuffisant pour le navigateur; les en-têtes de contrôle d’accès doivent être renvoyés pour l’origine réelle du Web. Les résultats bruts sont enregistrés sous `/tmp/congolibs-cors-probe.txt`.

Le schéma live précise que le changement de mot de passe appelle la méthode Django `SetPasswordForm.save`, attend `new_password1` et `new_password2`, et accepte l’authentification cookie ou Token. Il n’expose pas la cause du HTTP 500. Il faut lire la traceback dans le journal d’erreurs PythonAnywhere à l’heure exacte de la requête avant de choisir un correctif applicatif.

Références consultées : [OpenAPI CongoLibs](https://ledevfreelance.pythonanywhere.com/api/schema/?format=json), [DRF — AJAX, CSRF et CORS](https://www.django-rest-framework.org/topics/ajax-csrf-cors/), [django-cors-headers — configuration](https://github.com/adamchainz/django-cors-headers#configuration), [PythonAnywhere — Internal Server Error](https://help.pythonanywhere.com/pages/InternalServerError/), [Django — CORS](https://docs.djangoproject.com/en/6.1/topics/security/). Aucun POST n’a été envoyé.


## Tests demandés lecture/téléchargement — 3 décembre 2026

Tests GET en lecture seule sur un document public (`9f3c017e-5406-413b-9b42-f3847bbd6193`, « Pleurer-Rire ») : `GET /api/v1/documents/{id}/` répond HTTP 200 avec les métadonnées. En reproduisant le GET mobile comme le client (sans jeton disponible, `Accept: */*`), `GET /api/mobile/documents/{id}/download/` répond HTTP 401 et « Authentication credentials were not provided. »; le endpoint est protégé, donc aucun PDF n’a pu être lu/téléchargé lors de ce test. Le prévol `OPTIONS` du download répond HTTP 200 mais ne renvoie toujours pas les en-têtes CORS. L’absence d’`adb`, d’émulateur Android et de jeton utilisateur empêche un essai réel dans l’application mobile native.

L’export Web précédent est servi localement pour une vérification navigateur. Ne pas confondre l’affichage de l’interface avec un téléchargement réussi : le GET d’API nécessite authentification et le navigateur est bloqué par le CORS constaté. Aucun POST n’a été effectué.


## Vérification utilisateur — lecture Web et mobile — 3 décembre 2026

L’export Web servi en prévisualisation s’affiche; après le chargement, l’accueil indique « Catalogue indisponible / Impossible de se connecter ». Le navigateur de test utilisait l’origine `https://8001-icooujn39950j44pkl9vk-597a6f09.us5.manus.computer`; un GET public et le prévol OPTIONS du téléchargement retestés avec cette origine n’avaient toujours aucun `Access-Control-Allow-Origin`. L’interface est donc rendue, mais le catalogue et le parcours web de lecture/téléchargement échouent avant d’accéder aux données API.

Aucun `adb` ou émulateur Android n’est installé et aucun jeton d’un compte réel n’est disponible. Le GET mobile sans authentification répond HTTP 401; il n’a renvoyé aucun PDF. `expo export --platform android` a échoué lors de la génération du bytecode Hermes (erreur de l’exécutable local); `expo export --platform android --no-bytecode` a réussi et produit un bundle JS Android, mais ce n’est pas un test d’exécution sur appareil.

Au moment des tests, les téléchargements/lectures n’étaient pas validés : l’interface Web est bundleable mais les appels API navigateur sont bloqués par CORS; l’accès mobile est protégé et aucun test authentifié n’a été possible. L’utilisateur a ensuite explicitement demandé le push des travaux côté client. Celui-ci ne doit pas être présenté comme une preuve que les appels API fonctionnent.


## Commit et push — 3 décembre 2026

À la demande explicite de l’utilisateur, la refonte cliente et le rapport à Morel Ibeaho ont été commités sous `2295f2d` (`Refine CongoLibs UI and document API diagnostics`) et poussés avec succès sur `origin/main` du dépôt `Ebana27/Congo_libs`. Le commit ne touche qu’à `App/`. Ce push livre les changements et le diagnostic; il ne signifie pas que la lecture/téléchargement fonctionne déjà, puisque CORS bloque le Web et qu’aucun essai mobile authentifié n’a été possible.

## Refonte mobile depuis les maquettes — 5 décembre 2026

L’archive `congolibs_interface.zip` fournie par l’utilisateur a été examinée. Les références SVG présentent une interface claire vert/blanc : filtres en pastilles, couvertures portrait, catalogue Explorer en liste, fiche documentaire illustrée et navigation basse à quatre entrées. Les écrans TV, montre et ordinateur de l’archive ne sont pas implémentés dans cette passe.

L’accueil (`app/(tabs)/index.js`) garde le chargement API et ajoute une présentation par filtres, dernier ajout et ressources récentes. `discovery.js` devient Explorer avec recherche et filtres locaux sur le catalogue réel; `search.js` adopte ce vocabulaire. La fiche `app/document/[id].js` a une hiérarchie plus claire tout en conservant ses actions existantes. `BookCard` et `DocumentListItem` utilisent une couverture locale lorsqu’aucune image réelle n’est fournie. La barre d’onglets est ordonnée Accueil → Explorer → Ajouter → Profil; la route Bibliothèque est conservée mais masquée dans la barre, Explorer affichant déjà le catalogue complet. Les fonds globaux passent au blanc et les surfaces secondaires au vert très pâle; le vert principal reste sombre pour garder un contraste correct avec le texte blanc.

Couverture d’exemple générée à partir de l’icône CongoLibs et optimisée en JPEG portrait 600×900 (~48 Ko), dans `assets/images/books/congolibs-sample-cover.jpg`. Cette image est fictive et ne simule aucune fiche : aucun faux titre, auteur, avis ou statistique n’est ajouté aux réponses/catalogues API. Aucun endpoint, flux backend ou autre dossier que `App/` n’est modifié.

Vérifications du 5 décembre : `git diff --check` passe; `npx expo export --platform web --output-dir /tmp/congolibs-ui-web-final` passe; `npx expo export --platform android --no-bytecode --output-dir /tmp/congolibs-ui-android-final` passe et inclut l’asset JPEG. Ces exports valident le bundling seulement, pas le rendu sur appareil, l’authentification, CORS, ni le fonctionnement des téléchargements ou du lecteur. Commit et push de cette passe à consigner ci-dessous.

Commit de cette passe : `4c4db05` (`Refine CongoLibs mobile UI from mockups`), poussé sur `origin/main`. Après push et fetch, le HEAD local et `origin/main` correspondent au SHA complet `4c4db05a1b66a32a8b7f6725201fa23c23773d3b`; l’arbre de travail était propre. Le push livre l’interface et les assets mais ne constitue pas un test API ou appareil.

## Correction de la barre d’état Android — 5 décembre 2026

La capture fournie par l’utilisateur montre en haut une bande noire dans la zone de la barre d’état Android. Le layout racine demandait une barre transparente/translucide, laissant visible le fond natif noir. Le runtime affiche maintenant une barre non translucide avec la couleur de fond du thème (`#FFFFFF`) et les icônes système sombres; `app.json` répète les mêmes réglages via `androidStatusBar`. L’objectif est de garder heure et icônes visibles sur fond blanc, pas de masquer la barre.

Vérification : `npx expo config --type public --json` restitue `dark-content`, `#FFFFFF` et `translucent: false`; exports Expo Web et Android JS (`--no-bytecode`) réussis; `git diff --check` passe. Ces vérifications confirment le paramétrage et le bundling seulement : aucun appareil/émulateur Android n’est disponible ici, donc le rendu visuel final reste à confirmer sur le téléphone (redémarrer/recharger l’application; les valeurs natives d’`app.json` peuvent nécessiter une reconstruction si l’ancien binaire est utilisé).


## Reprise de la fidélité aux maquettes — 5 décembre 2026

L’utilisateur a signalé que la première passe d’interface (`4c4db05`) n’était pas assez fidèle et a demandé de recommencer sans interprétation personnelle. Les références sont les SVG de `congolibs_interface.zip`, en particulier `congolibs_design.svg` et `congolibs_design (1).svg`; la capture WhatsApp jointe n’a pas été rouverte. Le point de départ Git était `main`, propre et alignée avec `origin/main` sur `3c9ab2e` (correctif StatusBar déjà poussé).

La nouvelle passe corrige uniquement les écrans mobiles représentés dans les SVG :

- Accueil : marque CongoLibs, recherche et profil, six filtres `Tous`, `BEPC`, `BAC`, `Concours`, `Livres`, `Fac`, puis `Dernier ajout` et `Les plus consultés` en grille de trois colonnes.
- Explorer : recherche en premier, filtres `Terminale`, `Mathématiques`, `Année` et `Gratuit`, nombre de résultats, tri par date et liste verticale. Le titre de page et la barre de marque qui ne figuraient pas dans la maquette ont été retirés.
- Fiche documentaire : retour et favori, couverture, titre, métadonnées réellement présentes, actions `Lire` et `Télécharger`, recommandations conditionnelles et barre basse à quatre icônes.
- Navigation : quatre icônes seulement, sans libellés; l’onglet sélectionné reçoit un fond vert très pâle. La StatusBar blanche du commit `3c9ab2e` est conservée.
- Palette : vert vif `#2ECC1F`, logo vert `#22B514`, fond blanc, fond de carte `#F0FCEE`, pastilles gris clair et texte sombre.

Les contenus chiffrés et fiches d’exemple des maquettes (notes, avis, pages, taille PDF, nombre de lectures, sujets, gratuité) ne sont pas injectés comme vérités de l’API. Les métadonnées complémentaires ne sont affichées que si elles sont réellement présentes dans les objets reçus; la seule illustration fictive reste `assets/images/books/congolibs-sample-cover.jpg`. La section « Les plus consultés » utilise uniquement des documents du catalogue; faute d’un indicateur de consultation confirmé dans la documentation locale, aucune statistique ni classement de popularité n’est inventé, et l’ordre réel de popularité n’est pas vérifié. Le GET public de catalogue tenté depuis le sandbox n’a pas abouti à cause d’une fermeture TLS, sans modifier ni appeler une route d’écriture.

Aucun endpoint, contrat backend, dossier hors `App/` ou donnée locale de démonstration n’a été ajouté. Les actions Lire/Télécharger et les appels existants restent inchangés; ils ne sont pas validés par un essai authentifié dans cette passe.

Vérifications : `git diff --check` passe; `npx expo export --platform web --output-dir /tmp/congolibs-fidelity-web` passe; `npx expo export --platform android --no-bytecode --output-dir /tmp/congolibs-fidelity-android` passe. Ce sont des vérifications de bundle, pas un test visuel sur téléphone ni un test du backend. Commit `17297087f2bc3625d35ef048fe115f27f1b07056` (`Align CongoLibs mobile UI with supplied mockups`) poussé avec succès sur `origin/main`; le SHA distant est identique.
