# Architecture de l’application CongoLibs

État décrit le 1er décembre 2026. Ce document porte sur le client situé dans `App/`. Le backend reste un service séparé.

## Vue d’ensemble

CongoLibs est une application Expo multiplateforme iOS, Android et Web. Elle utilise React Native et JavaScript, avec Expo Router pour les routes, React Native Paper pour les composants et thèmes Material 3, et un service API séparé pour les échanges avec CongoLibs.

```text
Expo Router (app/)
  ├── Écrans et navigation par onglets
  ├── Composants partagés (src/components/)
  ├── Thème et polices (src/constants/)
  └── Services API (src/services/api/)
        ├── API v1 via Axios
        ├── routes mobiles /api/mobile via fetch
        └── stockage local de session et fichiers
              ↓ HTTPS
        API CongoLibs distante
```

## Navigation et écrans

La structure de fichiers `app/` définit la navigation Expo Router. `app/_layout.js` charge les polices puis enveloppe l’application avec `SafeAreaProvider`, `PaperProvider` et `ToastProvider`. Il configure un Stack sans en-têtes natifs et fixe `onboarding/index` comme route initiale.

`app/(tabs)/_layout.js` contient la navigation principale : Accueil, Bibliothèque, Ajouter, Découverte et Profil. L’onglet Ajouter intercepte la sélection pour ouvrir le menu arqué `ArcAddMenu`, au lieu de naviguer vers un écran de contenu classique.

Les routes en dehors des onglets sont organisées par fonction : `app/auth/` regroupe connexion, inscription, demande et confirmation de reset, changement de mot de passe connecté et vérification d’e-mail. `app/document/[id].js` affiche le détail dynamique d’un document; `reader.js` et `webview.js` gèrent les vues de lecture. Les autres écrans racine comprennent recherche, édition de profil, paramètres, aide, notifications et historique des téléchargements.

## Interface et design system

`react-native-paper` fournit les composants d’interface et la base Material 3. `src/constants/paperTheme.js` adapte le thème Paper avec les couleurs et polices partagées. `src/constants/themes.js` centralise la palette, les styles typographiques, les espacements et les rayons de bordure. Les polices sont déclarées dans `src/constants/fonts.js` et chargées avant l’affichage de l’application.

`MaterialCommunityIcons` de `@expo/vector-icons` est utilisé pour les icônes. Les composants réutilisables sont classés dans `src/components/` : éléments de livres, éléments de découverte et composants partagés. Le retour asynchrone global utilise `ToastProvider`, basé sur Paper `Snackbar`, avec `useToast()` depuis les formulaires.

## Couche API

La couche API est dans `src/services/api/`.

`congolibsAPI.js` configure Axios avec la base `EXPO_PUBLIC_API_URL` (par défaut `https://ledevfreelance.pythonanywhere.com/api/v1`), les en-têtes JSON, un délai d’attente, les fonctions génériques GET/POST/PUT/PATCH/DELETE et la gestion uniforme des erreurs. Un intercepteur ajoute `Authorization: Token <jeton>` aux requêtes authentifiées et invalide la session en cas de 401. Le même module gère les fonctions historiques de connexion, profil, catalogue et téléchargement.

`extendedAPI.js` regroupe les autres opérations documentées : inscription e-mail, vérification et renvoi d’e-mail, confirmation de reset, mise à jour du compte, historique, opérations CRUD de documents, routes d’administration et plusieurs endpoints mobiles. Il réutilise les fonctions génériques du client pour les opérations v1. Les routes `/api/mobile/` utilisent un helper `fetch` séparé, dérivent l’origine de l’API v1 et reprennent le jeton stocké.

L’inventaire des 44 chemins et 66 opérations du schéma OpenAPI est maintenu dans `API_DOC.md`. Les wrappers admin ou mobiles ne signifient pas nécessairement qu’un écran utilisateur les déclenche. Certaines de ces opérations n’ont pas de corps ou de réponse décrits par OpenAPI.

## Session, cache et fichiers

Le jeton est conservé dans SecureStore sur iOS et Android. Sur Web, le stockage de jeton passe par AsyncStorage. Le cache de l’utilisateur est enregistré dans AsyncStorage. `loadToken()` alimente les requêtes; `clearSession()` supprime le jeton et le cache utilisateur; `persistTokenFrom()` extrait et persiste un jeton retourné par les routes d’authentification.

Le téléchargement mobile utilise `GET /api/mobile/documents/{document_id}/download/`, distinct de la base v1. La réponse binaire est écrite dans le répertoire documents via l’API fichier d’Expo. `expo-sharing` ouvre ensuite le partage système si celui-ci est disponible. Les erreurs de validation structurées sont converties en message d’interface; les erreurs de lecture ou de téléchargement gérées s’affichent dans un Snackbar.

## Configuration et compilation

`app.json` porte le nom, le slug, les schemes, les plugins Expo, les icônes, le splash screen, les identifiants natifs et l’identifiant de projet EAS. `eas.json` définit les profils `development`, `preview`, `ios-simulator`, `ios-internal` et `production`. Les scripts de développement et build se trouvent dans `package.json`, dont l’export Web et les builds EAS.

Les identifiants iOS et Android configurés sont actuellement `com.anonymous.congolibs`; ils restent à confirmer avant distribution. Aucun build natif ni publication de l’application n’est décrit comme effectué dans cette étape.

## Limites techniques connues

Les erreurs CORS observées sur la liste publique Web doivent être corrigées côté backend; le client navigateur ne peut pas contourner proprement les règles CORS. Les logs joints ont également montré une réponse HTTP 400 de téléchargement avec une erreur liée à `license`. Le wrapper de création de licence existe, mais OpenAPI ne précise ni son corps ni le consentement attendu; le téléchargement ne crée donc pas automatiquement de licence.

Une erreur HTTP 500 sur le changement de mot de passe a été rapportée auparavant. L’écran utilise la route documentée de changement de mot de passe, mais le problème n’a pas été retesté avec un compte réel. Les routes mobiles spécialisées, les parcours authentifiés, le lecteur natif et les builds natifs nécessitent encore des validations sur les plateformes et comptes cibles.

## Fichiers de référence

- `app/` : routes et écrans Expo Router.
- `src/components/` : composants UI partagés et spécifiques.
- `src/constants/` : polices, palette et thème Paper.
- `src/services/api/` : clients réseau et wrappers d’endpoints.
- `src/utils/logger.js` : journalisation applicative.
- `API_DOC.md` : contrats et couverture OpenAPI.
- `CONTEXTE.md` : note de reprise et historique des décisions.
