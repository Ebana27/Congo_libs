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
- Analyse Babel complète : 37 fichiers JavaScript valides. Le contrôle des 22 noms MDI utilisés dans les composants n’a trouvé aucune icône invalide.
- `git diff --check` passe. Recherche ciblée : aucune référence Lucide, ni ancienne route `/telecharger/` dans l’application. `git status` ne montre que des modifications sous `App/`.
- `npm uninstall lucide-react-native` a retiré la dépendance. npm signale toujours 6 vulnérabilités (3 modérées, 3 élevées); aucun `npm audit fix --force` lancé.

Le 1er décembre 2026, l’upstream `origin/main` a été vérifié aligné sur `main` avant le commit. Le commit `3fff6e9` (`Refactor CongoLibs App UI and API alignment`) a été poussé avec succès de `main` vers `origin/main`; les 43 fichiers concernés étaient tous sous `App/`, et l’arbre de travail était propre après le push. Aucun fichier backend n’a été inclus.

Limites non résolues : CORS Web côté backend; corps/réponses mobiles login/inscription absents du schéma; corps binaire du téléchargement non spécifié; aucun test d’authentification réelle, de téléchargement authentifié, de partage système ou de lecteur natif exécuté. La qualité responsive n’a pas été examinée par navigateur ou capture d’écran; les contraintes de l’environnement demandent de ne pas utiliser de navigateur pour valider sans demande explicite ou défaut signalé.
