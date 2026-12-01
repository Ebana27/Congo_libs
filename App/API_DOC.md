# API CongoLibs — contrat vérifié

Cette note reflète le schéma OpenAPI live consulté le 30 novembre 2026, et non les anciennes notes de développement supprimées ci-dessous. Le backend reste indépendant de ce projet; aucun fichier backend n’est modifié.

- Swagger : [ledevfreelance.pythonanywhere.com/api/docs/](https://ledevfreelance.pythonanywhere.com/api/docs/)
- Schéma OpenAPI : [ledevfreelance.pythonanywhere.com/api/schema/?format=json](https://ledevfreelance.pythonanywhere.com/api/schema/?format=json)
- Version du document : OpenAPI 3.0.3, API 1.0.0. Le schéma ne fournit pas d’objet `servers`.
- Hôte par défaut : `https://ledevfreelance.pythonanywhere.com`.

## Authentification et base URL

Le schéma déclare `tokenAuth` comme un en-tête `Authorization` avec le préfixe obligatoire `Token`, par exemple `Authorization: Token <jeton>`. Il déclare aussi `cookieAuth` pour les sessions web; l’application native utilise `tokenAuth`.

La plupart des routes de catalogue et d’authentification sont préfixées par `/api/v1`. La route de téléchargement mobile est séparée sous `/api/mobile`, sans le préfixe `/api/v1`. Le client utilise `EXPO_PUBLIC_API_URL` (par défaut `https://ledevfreelance.pythonanywhere.com/api/v1`) pour les appels v1 et dérive l’origine du domaine pour composer la route mobile.

## Opérations appelées par l’application

| Fonction | Méthode et chemin | Sécurité déclarée | Contrat observé |
|---|---|---|---|
| Connexion | `POST /api/v1/users/auth/login-mobile/` | `tokenAuth` ou accès anonyme | L’opération existe, mais le schéma ne décrit ni corps de requête ni schéma de réponse. Le client envoie `{ username, password }` et accepte `key` ou `token` si retourné; ces détails ne sont pas confirmés par OpenAPI. |
| Inscription | `POST /api/v1/users/auth/register-mobile/` | `tokenAuth` ou accès anonyme | L’opération existe, mais le corps et la réponse ne sont pas décrits. Le client envoie `{ username, email, password1, password2 }`; la forme n’est pas confirmée par le schéma mobile. |
| Utilisateur courant | `GET /api/v1/users/auth/user/` | `tokenAuth` | Réponse 200 sans schéma de corps documenté. |
| Déconnexion | `POST /api/v1/users/auth/logout-mobile/` | `tokenAuth` | Réponse 200 sans schéma de corps documenté. |
| Mot de passe oublié | `POST /api/v1/users/auth/password/reset/` | accès anonyme autorisé | Corps `PasswordReset` documenté avec `email` requis; réponse 200 `RestAuthDetail`. |
| Liste publique | `GET /api/v1/documents/` | accès anonyme autorisé | Réponse 200 : tableau de `PublicDocument`. Le schéma ne déclare pas de paramètres de requête pour cette opération. |
| Détail public | `GET /api/v1/documents/{id}/` | accès anonyme autorisé | `id` est un UUID; réponse 200 `PublicDocument`. |
| Téléchargement mobile | `GET /api/mobile/documents/{document_id}/download/` | `tokenAuth` | `document_id` est un UUID; le schéma déclare une réponse 200 sans type de contenu ni schéma de corps. Le client envoie `Authorization: Token …` et enregistre la réponse binaire sous forme de PDF; le format binaire n’est pas précisé par OpenAPI. |

`PublicDocument` déclare `id` (UUID, lecture seule), `type`, `nom` (255 caractères maximum), `date_creation` (lecture seule) et `delete` (lecture seule). Le schéma ne décrit pas de couverture, note, auteur, favoris ou recommandations dans cette réponse.

Les pages Découverte et Recherche peuvent présenter des filtres dans l’interface, mais OpenAPI ne déclare pas de filtres `q` ou `type` pour `GET /api/v1/documents/`. Ne pas supposer que le serveur filtre ces paramètres tant que le backend ne documente pas leur prise en charge.

## Routes documentées mais non intégrées

L’historique `GET /api/v1/documents/telechargements/` est aussi documenté sous `tokenAuth`, mais aucun écran de l’application ne le consulte actuellement.

Le schéma contient aussi des opérations protégées par `tokenAuth`, sans corps ni réponse détaillés :

- `POST /api/mobile/devices/register/`;
- `POST /api/mobile/documents/{document_id}/license/`;
- `POST /api/mobile/documents/{document_id}/screen-capture/`;
- `POST /api/mobile/licenses/{license_id}/renew/`.

La documentation générée ne précise pas si ces opérations doivent précéder ou accompagner le téléchargement. L’application ne les appelle pas et n’invente pas de parcours de licence.

L’API expose également de nombreuses routes d’administration; elles sont hors du parcours utilisateur CongoLibs. Le schéma permet `PUT`/`PATCH /api/v1/users/auth/user/`, mais l’écran d’édition de profil de l’application indique un enregistrement local et ne prétend pas synchroniser le profil.

## Limites observées

Lors de l’audit précédent du 30 novembre 2026, les GET publics testés répondaient 200; `/api/v1/documents/` renvoyait 2 éléments et les routes par type `livres`, `bac` et `concours` étaient vides. La réponse de liste testée ne contenait pas `Access-Control-Allow-Origin`, ce qui bloque l’accès navigateur sans correction CORS côté backend. Ces observations peuvent changer; aucun appel d’écriture ni test de téléchargement authentifié n’a été envoyé pendant l’audit.
