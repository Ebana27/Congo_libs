# API CongoLibs — couverture cliente

Document établi à partir du schéma OpenAPI 3.0.3 / API 1.0.0 relu le 1er décembre 2026 et vérifié le 5 décembre 2026 contre l’implémentation backend locale pour le DRM mobile. Le schéma live expose **44 chemins et 66 opérations HTTP**, mais ne décrit pas encore tous les corps et réponses DRM. Les contrats DRM ci-dessous proviennent du code backend et doivent être comparés au déploiement avant toute mise en production.

- Swagger : [documentation API](https://ledevfreelance.pythonanywhere.com/api/docs/)
- Schéma : [OpenAPI JSON](https://ledevfreelance.pythonanywhere.com/api/schema/?format=json)
- Origine par défaut : `https://ledevfreelance.pythonanywhere.com`
- API v1 : `EXPO_PUBLIC_API_URL` (par défaut `https://ledevfreelance.pythonanywhere.com/api/v1`). Les opérations `/api/mobile/` sont construites séparément à partir de l’origine.
- Auth mobile : `Authorization: Token <jeton>` (schéma `tokenAuth`). Le Web utilise le stockage AsyncStorage; les appareils natifs utilisent SecureStore.

## Parcours reliés à l’interface

L’inscription appelle `POST /api/v1/users/auth/registration/`, puis propose la vérification par `POST /api/v1/users/auth/registration/verify-email/` (`{key}`) ou le renvoi par `POST /api/v1/users/auth/registration/resend-email/` (`{email}`). La confirmation de reset appelle `POST /api/v1/users/auth/password/reset/confirm/` avec `{uid, token, new_password1, new_password2}`; la demande initiale utilise `POST /api/v1/users/auth/password/reset/` avec `{email}`. Les écrans de connexion, d’inscription, de vérification et de reset montrent leurs retours via le toast global.

L’édition du profil envoie un `PATCH /api/v1/users/auth/user/` et met à jour le cache local. L’adresse e-mail reste non modifiable dans l’écran, conformément au contrat utilisé. L’écran Historique appelle `GET /api/v1/documents/telechargements/`. La connexion et la déconnexion standard de l’app continuent d’utiliser les opérations mobiles déjà présentes dans `congolibsAPI.js`. Le changement de mot de passe connecté utilise `POST /api/v1/users/auth/password/change/`.

Le téléchargement mobile DRM utilise les opérations suivantes, toutes protégées par `Authorization: Token <jeton>` et HTTPS :

1. `POST /api/mobile/devices/register/` avec `{device_uuid, label?}`. `device_uuid` est un UUID; `label` est facultatif. La réponse est `201` pour un nouvel appareil ou `200` pour un appareil déjà enregistré. Un appareil révoqué ou la limite d’appareils renvoie `403`.
2. `POST /api/mobile/documents/{document_id}/license/` avec `{device_uuid}`. L’appareil doit appartenir à l’utilisateur connecté et être actif. La réponse `201` contient `license_id`, `document_id`, `device_uuid`, `content_key` (clé AES-256 encodée en Base64 URL-safe), `expires_at` et `server_time`. Une configuration de licence absente renvoie `503`; les limites de quota renvoient `403`.
3. `GET /api/mobile/documents/{document_id}/download/?license={license_id}`. La licence doit appartenir à l’utilisateur, au document et à un appareil actif, et ne pas être révoquée ou expirée. La réponse réussie est un flux `application/octet-stream` : nonce AES-GCM de 12 octets, puis PDF filigrané chiffré et son tag d’authentification. Ce n’est pas un PDF lisible directement. Les réponses sensibles utilisent `Cache-Control: no-store, private`.
4. `POST /api/mobile/licenses/{license_id}/renew/` renouvelle une licence non révoquée associée à un appareil actif; le corps est vide et la réponse reprend le schéma de licence.
5. `POST /api/mobile/documents/{document_id}/screen-capture/` avec `{device_uuid, license_id}` enregistre un événement de capture associé à une licence valide.

Les requêtes sans jeton sont rejetées (`401`). Les validations de corps ou de paramètres invalides renvoient `400`; le téléchargement sans paramètre `license` n’est pas une demande valide. Le client doit distinguer ces réponses des erreurs `403`, `502` (source de document indisponible), `503` (configuration/clé de licence) et `422` (PDF illisible). Le serveur ne demande actuellement aucun consentement DRM séparé : l’obtention d’une licence est déclenchée par l’action de téléchargement dans l’application.

## Inventaire complet des chemins et méthodes

Les wrappers sont répartis entre `src/services/api/congolibsAPI.js` (client réseau et opérations déjà utilisées) et `src/services/api/extendedAPI.js` (opérations additionnelles). Les routes admin et les opérations mobiles spécialisées sont couvertes par des wrappers de service; leur présence ne signifie pas qu’un écran de l’application les déclenche.

### Mobile — 5 chemins

- `POST /api/mobile/devices/register/` — corps `{device_uuid, label?}`; enregistre ou met à jour l’appareil.
- `GET /api/mobile/documents/{document_id}/download/?license={license_id}` — renvoie le document filigrané chiffré (`application/octet-stream`), pas un PDF en clair.
- `POST /api/mobile/documents/{document_id}/license/` — corps `{device_uuid}`; délivre une licence et la clé de contenu.
- `POST /api/mobile/documents/{document_id}/screen-capture/` — corps `{device_uuid, license_id}`; enregistre un événement de capture.
- `POST /api/mobile/licenses/{license_id}/renew/` — renouvelle la licence associée à un appareil actif.

### Administration — 6 chemins

- `GET /api/v1/admin/auth/csrf/`
- `POST /api/v1/admin/auth/login/`
- `POST /api/v1/admin/auth/logout/`
- `GET /api/v1/admin/auth/me/`
- `GET /api/v1/admin/dashboard/`
- `GET /api/v1/admin/users/`

Ces routes ont des wrappers dans `extendedAPI.js`; aucune console d’administration n’est ajoutée au parcours utilisateur.

### Documents — 13 chemins

- `/api/v1/documents/` — `GET`, `POST`.
- `/api/v1/documents/{id}/` — `GET`, `PUT`, `PATCH`, `DELETE`.
- `/api/v1/documents/{id}/meta/` — `GET`.
- `/api/v1/documents/{id}/pages/{page}/` — `GET`.
- `/api/v1/documents/admin/documents/` — `GET`, `POST`.
- `/api/v1/documents/admin/documents/{id}/` — `GET`, `PUT`, `PATCH`, `DELETE`.
- `/api/v1/documents/bac/` — `GET`, `POST`.
- `/api/v1/documents/bac/{document}/` — `GET`, `PUT`, `PATCH`, `DELETE`.
- `/api/v1/documents/concours/` — `GET`, `POST`.
- `/api/v1/documents/concours/{document}/` — `GET`, `PUT`, `PATCH`, `DELETE`.
- `/api/v1/documents/livres/` — `GET`, `POST`.
- `/api/v1/documents/livres/{document}/` — `GET`, `PUT`, `PATCH`, `DELETE`.
- `/api/v1/documents/telechargements/` — `GET`; également relié à l’écran Historique.

Les wrappers CRUD et lecture couvrent les méthodes exposées, sans les invoquer automatiquement. Le schéma ne déclare pas de paramètres de filtre pour la liste publique.

### Authentification et utilisateurs — 20 chemins

- `/api/v1/users/auth/google/` — `POST`.
- `/api/v1/users/auth/login/` — `POST`.
- `/api/v1/users/auth/login-mobile/` — `POST`.
- `/api/v1/users/auth/logout/` — `POST`.
- `/api/v1/users/auth/logout-mobile/` — `POST`.
- `/api/v1/users/auth/password/change/` — `POST`.
- `/api/v1/users/auth/password/reset/` — `POST`.
- `/api/v1/users/auth/password/reset/confirm/` — `POST`.
- `/api/v1/users/auth/register-mobile/` — `POST`.
- `/api/v1/users/auth/registration/` — `POST`.
- `/api/v1/users/auth/registration/resend-email/` — `POST`.
- `/api/v1/users/auth/registration/verify-email/` — `POST`.
- `/api/v1/users/auth/user/` — `GET`, `PUT`, `PATCH`.
- `/api/v1/users/csrf/` — `GET`.
- `/api/v1/users/login/` — `POST`.
- `/api/v1/users/login-mobile/` — `POST`.
- `/api/v1/users/logout/` — `POST`.
- `/api/v1/users/logout-mobile/` — `POST`.
- `/api/v1/users/register-mobile/` — `POST`.
- `/api/v1/users/session/` — `GET`.

L’inscription par e-mail et les aliases mobiles sont deux chemins distincts dans le schéma. Les corps et réponses des routes sans `requestBody` ou schéma de réponse ne sont pas inférés à partir des noms d’opération. Les fonctions acceptent des données génériques pour ces aliases; l’intégration d’un wrapper ne prouve pas que le backend les accepte dans un scénario réel.

## Limites et diagnostic des logs joints

Le prévol CORS de la liste de documents et de l’API mobile doit renvoyer `Access-Control-Allow-Origin` pour l’origine Web autorisée, ainsi que les méthodes et en-têtes demandés. Le client ne peut pas contourner une politique CORS. La liste `CORS_ALLOWED_ORIGINS` est configurée dans le backend; l’origine exacte de production doit aussi être présente dans l’environnement PythonAnywhere si cette variable y est définie.

Le rapport signale également un HTTP 500 lors du changement de mot de passe, sans traceback. Les tests backend locaux couvrent maintenant le changement valide et les erreurs de validation; ils ne permettent pas d’identifier la cause du 500 observé sur PythonAnywhere. Consulter son Error log et obtenir la traceback de la requête concernée avant toute correction spécifique côté serveur.

Le parcours client de téléchargement authentifié n’a pas été validé contre un compte réel. Un test de bout en bout doit confirmer le déploiement PythonAnywhere, la configuration de la clé DRM et que l’application enregistre l’appareil, demande une licence, puis reçoit et déchiffre le flux.
