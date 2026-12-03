# API CongoLibs — couverture cliente

Document établi à partir du schéma OpenAPI 3.0.3 / API 1.0.0 relu le 1er décembre 2026. Le schéma live expose **44 chemins et 66 opérations HTTP**. Les appels restent dans l’application cliente `App/`; aucun fichier backend n’est modifié.

- Swagger : [documentation API](https://ledevfreelance.pythonanywhere.com/api/docs/)
- Schéma : [OpenAPI JSON](https://ledevfreelance.pythonanywhere.com/api/schema/?format=json)
- Origine par défaut : `https://ledevfreelance.pythonanywhere.com`
- API v1 : `EXPO_PUBLIC_API_URL` (par défaut `https://ledevfreelance.pythonanywhere.com/api/v1`). Les opérations `/api/mobile/` sont construites séparément à partir de l’origine.
- Auth mobile : `Authorization: Token <jeton>` (schéma `tokenAuth`). Le Web utilise le stockage AsyncStorage; les appareils natifs utilisent SecureStore.

## Parcours reliés à l’interface

L’inscription appelle `POST /api/v1/users/auth/registration/`, puis propose la vérification par `POST /api/v1/users/auth/registration/verify-email/` (`{key}`) ou le renvoi par `POST /api/v1/users/auth/registration/resend-email/` (`{email}`). La confirmation de reset appelle `POST /api/v1/users/auth/password/reset/confirm/` avec `{uid, token, new_password1, new_password2}`; la demande initiale utilise `POST /api/v1/users/auth/password/reset/` avec `{email}`. Les écrans de connexion, d’inscription, de vérification et de reset montrent leurs retours via le toast global.

L’édition du profil envoie un `PATCH /api/v1/users/auth/user/` et met à jour le cache local. L’adresse e-mail reste non modifiable dans l’écran, conformément au contrat utilisé. L’écran Historique appelle `GET /api/v1/documents/telechargements/`. La connexion et la déconnexion standard de l’app continuent d’utiliser les opérations mobiles déjà présentes dans `congolibsAPI.js`. Le changement de mot de passe connecté utilise `POST /api/v1/users/auth/password/change/`.

Le GET de téléchargement s’effectue sur `GET /api/mobile/documents/{document_id}/download/` avec le jeton. Les HTTP 400 rapportés contenaient une clé JSON `license`, sans valeur dans le log joint. Le client affiche désormais les erreurs par champ. Si cette clé est renvoyée, il tente une fois `POST /api/mobile/documents/{document_id}/license/` sans corps, puis retente une fois le GET. C’est une tentative best-effort fondée sur le nom des routes; OpenAPI ne documente ni le corps, ni la réponse, ni la sémantique ou le consentement associé. Ce flux n’a pas été testé contre le serveur et ne garantit pas de débloquer le téléchargement.

Le changement de mot de passe connecté envoie `{new_password1, new_password2}` à `POST /api/v1/users/auth/password/change/`, conformément au schéma OpenAPI qui limite chaque champ à 128 caractères. Le formulaire applique cette même limite. Le HTTP 500 signalé ne peut pas être expliqué par une discordance visible entre le corps client et le schéma; son diagnostic requiert les journaux serveur ou un message de réponse plus détaillé.

## Inventaire complet des chemins et méthodes

Les wrappers sont répartis entre `src/services/api/congolibsAPI.js` (client réseau et opérations déjà utilisées) et `src/services/api/extendedAPI.js` (opérations additionnelles). Les routes admin et les opérations mobiles spécialisées sont couvertes par des wrappers de service; leur présence ne signifie pas qu’un écran de l’application les déclenche.

### Mobile — 5 chemins

- `POST /api/mobile/devices/register/` — wrapper `registerMobileDevice`; corps générique facultatif selon le manque de schéma.
- `GET /api/mobile/documents/{document_id}/download/` — parcours lecture/téléchargement relié à l’interface; l’ID attendu est un UUID.
- `POST /api/mobile/documents/{document_id}/license/` — wrapper `createDocumentLicense`; déclenché une seule fois si le GET de téléchargement échoue avec la clé `license`; corps et sémantique non documentés, comportement non validé sur le serveur.
- `POST /api/mobile/documents/{document_id}/screen-capture/` — wrapper `reportDocumentScreenCapture`; non déclenché par l’interface.
- `POST /api/mobile/licenses/{license_id}/renew/` — wrapper `renewDocumentLicense`; non déclenché par l’interface.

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

Le message `GET /documents/ status réseau` sous navigateur est compatible avec le problème CORS observé par un GET public en lecture seule : la réponse HTTP 200 ne contenait pas `Access-Control-Allow-Origin`. Le navigateur transforme alors souvent le refus CORS en erreur réseau. La correction appartient au backend; le client ne peut pas contourner proprement une politique CORS.

Les HTTP 400 du téléchargement rapportés dans le fichier joint portent une clé `license`. La valeur de l’erreur manque et OpenAPI n’explique pas le contrat de licence; il est donc impossible de confirmer le champ requis ou le parcours d’acceptation. Aucun appel d’écriture n’a été envoyé au backend durant cette reprise; aucun compte réel ni téléchargement autorisé n’a été testé.
