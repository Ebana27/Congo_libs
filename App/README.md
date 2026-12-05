# CongoLibs — application Expo

Application JavaScript avec Expo SDK 57, Expo Router et React Native Web. Le projet reste dans `App/` au sein du dépôt; les autres dossiers de la branche `main` ne font pas partie de cette refonte.

## Démarrer

Depuis `App/` :

```sh
npm install
npm run start
```

Pour le Web ou les clients natifs en développement :

```sh
npm run web
npm run ios
npm run android
```

## Interface

Les écrans utilisent React Native Paper 5.15.5 avec un thème Material 3 vert et ivoire, fourni par `src/constants/paperTheme.js`. Les icônes sont rendues par `MaterialCommunityIcons` d’Expo; `lucide-react-native` a été retiré. Les contrôles Paper et les écrans utilisent les polices Poppins présentes dans `assets/fonts/`.

La page d’accueil, la bibliothèque et la recherche chargent la liste publique de documents. Les filtres de type et de titre sont appliqués localement, car le schéma OpenAPI ne déclare pas de paramètres `q` ou `type` sur la liste. Les catégories de Découverte sont éditoriales. Le dépôt de documents, les notifications connectées et les favoris persistants ne sont pas intégrés.

La modification de profil actuelle est locale à l’appareil et ne synchronise pas les données avec le backend. Les préférences de réglages ne sont pas persistées. L’écran Notifications n’affiche pas de fausses notifications et signale l’absence de flux connecté. Les pages de connexion, inscription et réinitialisation utilisent les chemins mobiles/documentés, mais le schéma ne décrit pas les corps et réponses des deux opérations mobiles de connexion et d’inscription.

## API et limites Web

La documentation de référence est [Swagger](https://ledevfreelance.pythonanywhere.com/api/docs/) et le [schéma OpenAPI live](https://ledevfreelance.pythonanywhere.com/api/schema/?format=json). Les documents publics sont chargés depuis `GET /api/v1/documents/`. Le téléchargement mobile DRM enregistre d’abord l’appareil (`POST /api/mobile/devices/register/`), demande une licence (`POST /api/mobile/documents/{document_id}/license/` avec `device_uuid`), puis fournit son identifiant à `GET /api/mobile/documents/{document_id}/download/?license=…`. La réponse est un flux chiffré `application/octet-stream`, pas un PDF directement lisible.

**CORS Web :** le backend doit autoriser l’origine exacte de l’application Web via `CORS_ALLOWED_ORIGINS`. Les origines de développement `localhost:8081`/`127.0.0.1:8081` et le site `https://congolibs.netlify.app` sont prévues dans la configuration par défaut; une valeur définie sur PythonAnywhere doit les inclure ou déclarer l’origine de production réellement utilisée. Les appels API doivent répondre correctement aux prévols `OPTIONS`.

Voir [API_DOC.md](./API_DOC.md) pour les méthodes, l’authentification et les contrats incomplets. Voir [CONTEXTE.md](./CONTEXTE.md) pour les décisions de refonte et l’état de reprise.

## Exports et builds

```sh
npm run build:web
npm run build:ios:simulator
npm run build:ios:internal
npm run build:android:apk:eas
```

L’export Web produit `dist/` localement et ne le publie nulle part. `ios-simulator` produit un build pour le simulateur; `ios-internal` prépare une distribution Ad Hoc interne et nécessite un compte Apple Developer ainsi que l’enregistrement des appareils. Les scripts EAS existants sont conservés. Aucun hébergement, envoi App Store/Play Store ni build natif n’est demandé.

## Stack et vérifications

- Expo SDK `~57.0.24`, React Native `0.86.3`, React `19.2.3`, Expo Router `~57.0.22`.
- JavaScript (`.js`), sans TypeScript.
- Thème et polices Paper déclarés dans `app/_layout.js` et `src/constants/paperTheme.js`.
- `npx expo install --check` : dépendances compatibles SDK 57.
- `npx expo-doctor@latest` : 21/21 contrôles réussis.
- `npm run build:web` : export réussi; bundle JavaScript d’environ 2,2 Mo lors du dernier build.
- `npm uninstall lucide-react-native` a retiré la dépendance; npm signale toujours 6 vulnérabilités (3 modérées, 3 élevées). Aucune correction avec changements incompatibles n’a été appliquée.

Pour les contraintes, décisions produit, limites API et informations utiles aux agents IA, consulte [CONTEXTE.md](./CONTEXTE.md).
