# CONTEXTE — CongoLibs Expo

> Document de reprise pour les prochains agents. À mettre à jour après chaque étape notable, décision UX, découverte API ou vérification. Dernière mise à jour : 2026-12-01.

## Mission et limites

Dépôt local : `/home/ubuntu/projects/Congo_libs`, branche `main`. Le périmètre de modification autorisé est uniquement `/home/ubuntu/projects/Congo_libs/App/`. Ne pas modifier les autres dossiers du dépôt ni la branche `backend`. Référence backend : [Swagger](https://ledevfreelance.pythonanywhere.com/api/docs/) et [schéma OpenAPI live](https://ledevfreelance.pythonanywhere.com/api/schema/?format=json). Aucun fichier backend n’a été modifié. Les ajouts API présentement en cours ne sont pas commités ni poussés; ne pas les pousser sans demande explicite.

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

Le téléchargement est implémenté sur `GET /api/mobile/documents/{document_id}/download/` avec jeton `Token` et ID UUID. OpenAPI ne précise pas le média ou corps retourné; l’app enregistre la réponse binaire en PDF. Le wrapper `POST /api/mobile/documents/{document_id}/license/` est disponible, mais le backend ne documente pas le corps ni le consentement. Le code ne déclenche pas automatiquement une création de licence ni n’accepte des conditions à la place de l’utilisateur.

## Diagnostic des logs utilisateur et changements de cette reprise

Le fichier joint du 1er décembre montre un GET catalogue qui échoue côté Web sous statut « réseau », puis des réponses HTTP 400 de téléchargement contenant un objet JSON dont la seule clé affichée est `license`. La valeur exacte n’apparaît pas dans le log joint. Ce n’est donc pas un rejet d’authentification 401; le service attend probablement une condition liée à la licence, mais la règle précise n’est pas décrite dans l’OpenAPI. Il faut récupérer le message complet `[LECTURE] échec API` ou confirmer le contrat backend avant d’automatiser cette étape. Aucun appel POST/PUT/PATCH/DELETE n’a été envoyé pendant cette reprise.

Le client de téléchargement a été ajusté pour afficher les erreurs de validation par champ, afin qu’un message `license` ne soit plus remplacé par le texte générique « Erreur HTTP 400 ». Les erreurs API interceptées utilisent désormais le logger non fatal; les erreurs gérées de lecture/téléchargement sont affichées par Snackbar sans `console.error` susceptible de provoquer un overlay rouge en développement.

Le GET navigateur `/documents/` qui échoue en statut réseau concorde avec l’absence antérieure de l’en-tête `Access-Control-Allow-Origin` sur la réponse publique testée. CORS est une politique navigateur et sa correction nécessite un changement backend; ne pas tenter un contournement client. Cette hypothèse reste à confirmer sur le navigateur/réseau de l’utilisateur.

## Vérifications, risques et état Git

Vérifications historiques avant l’intégration courante : `npx expo install --check`, `npx expo-doctor@latest` (21/21), `npm run build:web`, analyse Babel des fichiers JavaScript, validation des icônes et `git diff --check` passaient. L’export Web précédent écrivait dans `dist/`; pour les nouvelles vérifications, utiliser un dossier sous `/tmp` afin de ne pas ajouter de sortie générée dans le projet.

État relevé le 1er décembre 2026 : branche `main`. Les changements locaux de l’intégration concernent uniquement `App/`; ils ne sont pas commités ni poussés. Ils comprennent les parcours email/reset/profil/historique, `extendedAPI.js`, l’export de `persistTokenFrom` nécessaire à l’auth standard, les diagnostics du détail document et les mises à jour de ce fichier ainsi que `API_DOC.md`. Refaire `git status --short`, `git diff --check` et l’export Web avant toute conclusion. Ne pas prétendre que le téléchargement, l’auth réelle ou l’intégration mobile ont été validés sans test autorisé avec compte.

Limites persistantes : CORS Web côté backend; corps/réponses absents pour plusieurs routes mobiles et admin; contrat licence et sa relation au téléchargement non précisés; aucune session réelle ou requête authentifiée n’a été testée pendant cette reprise; lecteur natif, partage système et build natif restent à valider.
