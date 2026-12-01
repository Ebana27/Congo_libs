# CONTEXTE — CongoLibs Expo

> Document de reprise pour les prochains agents. Le mettre à jour après chaque étape notable, décision UX, découverte API ou vérification. Dernière mise à jour : 2026-12-01.

## Mission et limites

Le dépôt local est `/home/ubuntu/projects/Congo_libs`, sur la branche locale `main` qui suit `origin/main`. Le périmètre autorisé est uniquement `/home/ubuntu/projects/Congo_libs/App/`. Ne modifier aucun autre dossier ni la branche `backend`. Le 30 novembre 2026, l’utilisateur a explicitement demandé la mise à jour de ce Markdown et un `git push`; le commit/push doit rester limité à `App/` sur `main`. Le backend de référence est [Swagger](https://ledevfreelance.pythonanywhere.com/api/docs/) et le [schéma OpenAPI live](https://ledevfreelance.pythonanywhere.com/api/schema/?format=json). Aucun fichier backend n’a été modifié.

L’application cible Expo SDK 57, iOS et Web, en JavaScript uniquement. Aucun hébergement Web ni envoi vers l’App Store ou le Play Store n’est demandé. Le croquis fourni reste la référence visuelle : palette verte, lecture mobile, hiérarchie nette et cartes simples. Ne pas rouvrir le fichier joint.

## Architecture UI et dépendances

Le client se trouve dans `App/`: Expo `~57.0.24`, React Native `0.86.3`, React `19.2.3`, Expo Router `~57.0.22`. Les écrans sont en `.js`, sans TypeScript. `react-native-paper@5.15.5` est la bibliothèque d’interface. `app/_layout.js` place l’application sous `PaperProvider` et sous `SafeAreaProvider`; `src/constants/paperTheme.js` configure Material 3, Poppins et la palette partagée de `src/constants/themes.js`. Les écrans et composants principaux ont été harmonisés avec Paper (`Text`, `Button`, `TextInput`, `Card`, `List`, `Dialog`, `Searchbar`, indicateurs et états vides).

Les icônes Lucide ont été remplacées par `MaterialCommunityIcons` de `@expo/vector-icons`. La dépendance `lucide-react-native` a été désinstallée; aucune référence applicative Lucide restante n’a été trouvée. Le contrôle glyphmap a validé les 22 noms passés directement à `MaterialCommunityIcons`. L’export Web inclut le fichier de police MaterialCommunityIcons (environ 1,3 Mo) et son bundle JavaScript est d’environ 2,2 Mo; garder cette empreinte à l’esprit, sans sacrifier les composants Paper demandés.

Guides officiels consultés : [Paper Getting Started](https://oss.callstack.com/react-native-paper/docs/guides/getting-started), [Paper Icons](https://oss.callstack.com/react-native-paper/docs/guides/icons) et [Paper Fonts](https://oss.callstack.com/react-native-paper/docs/guides/fonts). Le plugin Babel d’optimisation Paper est activé en production dans `babel.config.js` et passe actuellement l’export Web.

`app.json` conserve le slug `congolibs`, le scheme `congolibs` et l’ID EAS `133a5ac9-846a-4de0-a7f5-30132b757ea2`. L’identifiant iOS configuré reste `com.anonymous.congolibs`; il faudra le confirmer avant un build de distribution. Les profils EAS `development`, `preview`, `ios-simulator`, `ios-internal` et `production` sont conservés. Aucun build natif n’a été lancé.

## État de la refonte des écrans

La refonte Paper est terminée pour les écrans et composants de toutes les routes examinées : accueil, bibliothèque, découverte, ajout, profil, connexion, inscription, réinitialisation, onboarding, détail, lecteur, WebView, recherche, réglages, notifications, aide, édition de profil et modales partagées. L’en-tête partagé utilise Paper Appbar et ne montre plus de compteur de notifications fictif.

Le 1er décembre 2026, les trois visuels du onboarding ont été remplacés par des illustrations originales en PNG transparent (`assets/onboarding/onboarding-library.png`, `onboarding-search-download.png`, `onboarding-everywhere.png`), affichées avec `Image` et `resizeMode="contain"`. Les trois étapes et leurs textes sont conservés. Les images 1024×1024 font environ 1,5 Mo au total; l’ancien composant SVG et les trois SVG de onboarding ont été supprimés. Les références consultées pour les principes de clarté et de progression sont l’[analyse du onboarding Duolingo](https://goodux.appcues.com/blog/duolingo-user-onboarding), un [écran d’introduction Khan Academy](https://uiland.design/screens/khanacademy/screens/c66c5ea2-206e-4b7a-b072-be0543597933/screen/f5740bfb-0dfb-4979-b512-6a85fb7571cd) et le [guide de démarrage Libby](https://help.libbyapp.com/6103.htm); aucun visuel n’a été repris.

À noter pour une prochaine révision éditoriale : le texte de la troisième étape affirme encore que favoris et téléchargements suivent l’utilisateur sur tous ses appareils. Ce n’est pas pris en charge par le backend actuel; le texte a été conservé dans cette passe visuelle comme demandé. Les changements de cette reprise restent locaux et ne sont ni commités ni poussés.

L’accueil, la bibliothèque et la recherche chargent `GET /api/v1/documents/`. Les filtres de titre/type sont appliqués localement, car le schéma OpenAPI ne déclare pas de paramètres `q` ou `type` sur cette route. La bibliothèque n’utilise plus de liste de démonstration à IDs fictifs. Découverte reste éditoriale et ses catégories renvoient vers la recherche.

Les notifications sont un état vide explicitant qu’aucun flux backend n’est connecté. L’édition du profil indique que les modifications sont enregistrées localement via AsyncStorage/`cacheUser`, pas synchronisées. Les réglages ne prétendent pas persister. Le bouton Google non implémenté a été retiré. L’écran Ajouter indique qu’aucun endpoint de dépôt n’est intégré. Le détail conserve téléchargement/partage/routage, mais omet auteur, note et couverture non fournis par le schéma; son bouton favori est local. Le profil et l’aide n’affichent plus de fausses listes de favoris ou d’historique de téléchargements et expliquent les limites de synchronisation.

Le lecteur et WebView conservent les paramètres de source existants (`url`, `driveId`, `file`) et présentent une erreur ainsi qu’une possibilité de reprise. Leur intégration réelle avec les fichiers Drive/PDF reste à valider sur appareils cibles.

## Audit et alignement API

Le schéma live consulté le 30 novembre 2026 est OpenAPI 3.0.3, API 1.0.0, et expose 44 chemins sans objet `servers`. La majorité des chemins catalogue/authentification est sous `/api/v1`; les opérations mobiles spécifiques sont sous `/api/mobile`. L’authentification mobile documentée est `Authorization: Token <jeton>` (`tokenAuth`).

Opérations réellement utilisées : `GET /api/v1/documents/`, `GET /api/v1/documents/{id}/`, `GET /api/v1/users/auth/user/`, `POST /api/v1/users/auth/login-mobile/`, `POST /api/v1/users/auth/register-mobile/`, `POST /api/v1/users/auth/logout-mobile/`, `POST /api/v1/users/auth/password/reset/` et téléchargement `GET /api/mobile/documents/{document_id}/download/`. `downloadDocument` a été aligné sur ce GET mobile en construisant l’URL à partir de l’origine API et en envoyant le jeton `Token`; aucune étape de licence n’a été inventée.

Limites du schéma généré : les chemins login-mobile et register-mobile existent mais n’ont pas de `requestBody` ni de schéma de réponse; le client envoie les champs déjà utilisés par l’app et accepte une clé/token en réponse, sans que cela soit confirmé par OpenAPI. Le GET utilisateur et la déconnexion ont également des réponses non détaillées. La remise du fichier par le GET mobile est documentée sans type de média ou corps; l’app s’attend à un PDF. Le reset de mot de passe documente `{ email }`. `PublicDocument` expose `id` UUID, `type`, `nom`, `date_creation` et `delete`; pas de couverture, note, auteur, favoris ou recommandations.

Route de lecture non intégrée : `GET /api/v1/documents/telechargements/` (tokenAuth) expose l’historique, mais aucun écran ne le consulte. Routes mobiles non intégrées : `POST /api/mobile/devices/register/`, `POST /api/mobile/documents/{document_id}/license/`, `POST /api/mobile/documents/{document_id}/screen-capture/` et `POST /api/mobile/licenses/{license_id}/renew/`. Le schéma ne dit pas si elles sont nécessaires au téléchargement. Elles ne sont pas appelées. Les routes d’administration ne font pas partie du parcours utilisateur. `PATCH`/`PUT /api/v1/users/auth/user/` existent, mais l’écran d’édition de profil reste volontairement local.

Lors de l’audit antérieur, les GET publics testés répondaient 200; `/api/v1/documents/` renvoyait 2 documents et les routes par type `livres`, `bac` et `concours` étaient vides. La réponse testée ne contenait pas `Access-Control-Allow-Origin`, ce qui bloque l’accès Web navigateur jusqu’à correction CORS backend. Aucun appel POST/PUT/PATCH/DELETE ni téléchargement authentifié n’a été envoyé pendant l’audit ou la refonte.

`API_DOC.md` a été remplacé par une documentation basée sur le schéma live et distingue les routes intégrées, les contrats non décrits et les opérations non intégrées. L’outil HTML historique `App/index.html` a lui aussi été aligné sur le GET mobile de téléchargement et l’en-tête `Authorization: Token …`; ce n’est pas une route Expo supplémentaire.

## Vérifications et risques connus

Vérifications exécutées après les derniers ajustements :

- `npx expo install --check` : dépendances à jour pour SDK 57.
- `npx expo-doctor@latest` : 21/21 contrôles réussis.
- `npm run build:web` : export réussi vers `dist/`, bundle JavaScript d’environ 2,2 Mo.
- Après l’ajout des illustrations, `npm run build:web` passe aussi; les trois PNG sont référencés dans le bundle Web, avec alpha RGBA, et pèsent environ 1,5 Mo ensemble.
- Analyse Babel complète : 37 fichiers JavaScript valides. Le contrôle des 22 noms MDI utilisés dans les composants n’a trouvé aucune icône invalide.
- `git diff --check` passe. Recherche ciblée : aucune référence Lucide, ni ancienne route `/telecharger/` dans l’application. `git status` ne montre que des modifications sous `App/`.
- `npm uninstall lucide-react-native` a retiré la dépendance. npm signale toujours 6 vulnérabilités (3 modérées, 3 élevées); aucun `npm audit fix --force` lancé.

Le 1er décembre 2026, l’upstream `origin/main` a été vérifié aligné sur `main` avant le commit. Le commit `3fff6e9` (`Refactor CongoLibs App UI and API alignment`) a été poussé avec succès de `main` vers `origin/main`; les 43 fichiers concernés étaient tous sous `App/`, et l’arbre de travail était propre après le push. Aucun fichier backend n’a été inclus.

Limites non résolues : CORS Web côté backend; corps/réponses mobiles login/inscription absents du schéma; corps binaire du téléchargement non spécifié; aucun test d’authentification réelle, de téléchargement authentifié, de partage système ou de lecteur natif exécuté. La qualité responsive n’a pas été examinée par navigateur ou capture d’écran; les contraintes de l’environnement demandent de ne pas utiliser de navigateur pour valider sans demande explicite ou défaut signalé.

## Diagnostic complémentaire — 1er décembre 2026

L’utilisateur rapporte un log Web de `GET /documents/` en erreur réseau, des réponses HTTP 400 en lecture/téléchargement mobile et HTTP 500 lors d’un changement de mot de passe. Le GET catalogue répond actuellement 200 en test serveur-à-serveur, mais ne retourne pas `Access-Control-Allow-Origin` même avec un en-tête `Origin`; ceci explique probablement le message réseau dans le navigateur Web (blocage CORS), à corriger uniquement côté backend. L’endpoint mobile de téléchargement est bien `/api/mobile/documents/{document_id}/download/`, exige `Authorization: Token <jeton>` et requiert un UUID. Test sans authentification : 401, comme attendu. Le 400 rapporté ne peut pas être attribué sans le corps exact de la réponse; demander le détail des logs `[LECTURE] échec API` / code et réponse serveur. La réponse de téléchargement attendue comme PDF n’est pas définie dans OpenAPI.

La confirmation d’e-mail n’est pas établie dans le client actuel : il appelle `POST /users/auth/register-mobile/`, dont le schéma live ne décrit ni `requestBody` ni l’envoi d’un message. Le schéma expose cependant `POST /users/auth/registration/` (Register), `POST /users/auth/registration/verify-email/` (corps `{key}`), et `POST /users/auth/registration/resend-email/` (corps `{email}`). Ne pas annoncer que le flux `register-mobile` envoie un e-mail tant que l’implémentation backend ou un test de compte ne le confirme.

Les écrans Connexion, Inscription et Mot de passe oublié utilisent maintenant le `ToastProvider` global basé sur Paper Snackbar au lieu des modales d’erreur/succès; le toast persiste pendant le changement de route. L’action Réglages > Compte > Changer le mot de passe a été séparée de « Mot de passe oublié » : elle ouvre `app/auth/change-password.js` et envoie `POST /users/auth/password/change/` avec `{new_password1,new_password2}` et le jeton de session via Axios. Cette correction aligne l’appel client sur OpenAPI; elle ne corrige pas une erreur 500 interne du backend si elle persiste.

Validation après ces changements : `npx expo export --platform web --output-dir /tmp/congolibs-web-check` réussit; `git diff --check` réussit. Modifications locales non commitées, dans `App/` seulement. La confirmation d’e-mail et les erreurs 400/500 restent à vérifier avec une réponse de serveur complète et un compte réel; aucun appel authentifié n’a été réalisé.

Le warning Web `Animated: useNativeDriver is not supported` provenait des trois animations d’`ArcAddMenu`; elles utilisent maintenant le pilote JS sur Web et le pilote natif sur iOS/Android. L’export Web doit être relancé après cette modification. Aucun build ni test sur appareil Android n’a été exécuté dans cette passe.
