# Rapport technique à Morel Ibeaho — CongoLibs

**Destinataire :** Morel Ibeaho, développeur backend
**Date :** 3 décembre 2026
**Sujet :** blocage CORS Web, changement de mot de passe HTTP 500 et vérification du téléchargement/lecture mobile

## Synthèse

L’application cliente a été refondue dans `App/` et ses bundles Web et Android JavaScript sont générables. Les parcours de lecture et de téléchargement **ne sont pas encore validés comme fonctionnels** : le navigateur ne peut pas lire les réponses API en raison des en-têtes CORS absents, et le test mobile sans session reçoit le HTTP 401 attendu pour une route protégée. Le HTTP 500 du changement de mot de passe ne peut pas être corrigé de façon fiable sans consulter la traceback du serveur.

Aucun fichier backend ni aucune donnée de compte n’ont été modifiés. Les appels envoyés pendant les essais étaient des GET et OPTIONS seulement; aucun POST de licence, de mot de passe ou d’authentification n’a été envoyé.

## 1. CORS : correction à appliquer

Le `GET /api/v1/documents/` a répondu HTTP 200, mais sans `Access-Control-Allow-Origin`, avec `Origin: http://localhost:8081`. La prérequête `OPTIONS` — `Access-Control-Request-Method: GET` et `Access-Control-Request-Headers: authorization,content-type` — a aussi répondu HTTP 200 sans `Access-Control-Allow-Origin`, `Access-Control-Allow-Methods` ni `Access-Control-Allow-Headers`. Le même défaut a été observé depuis le navigateur de prévisualisation. Celui-ci affiche alors « Catalogue indisponible / Impossible de se connecter » et ne peut pas poursuivre vers la lecture ou le téléchargement.

Si la configuration du projet est bien Django, la correction recommandée est d’ajouter `django-cors-headers` et d’autoriser explicitement l’origine Web de production, ainsi que les origines locales de développement nécessaires. La documentation DRF recommande de produire ces en-têtes au niveau middleware; `CorsMiddleware` doit être placé avant les middlewares susceptibles de répondre, en particulier `CommonMiddleware`.

Exemple indicatif à adapter aux réglages existants :

```python
# settings.py
INSTALLED_APPS = [
    # applications déjà présentes
    "corsheaders",
]

MIDDLEWARE = [
    "corsheaders.middleware.CorsMiddleware",  # avant CommonMiddleware
    # conserver ici le reste de la configuration existante
]

CORS_ALLOWED_ORIGINS = [
    "http://localhost:8081",
    "http://127.0.0.1:8081",
    "https://<origine-web-de-production>",
]
CORS_URLS_REGEX = r"^/api/.*$"
```

Les valeurs entre chevrons sont à remplacer par l’origine exacte du site Web déployé. Ne pas ajouter de chemin après le nom d’hôte et ne pas ouvrir toutes les origines avec `CORS_ALLOW_ALL_ORIGINS=True` en production. Si le projet personnalise déjà `CORS_ALLOW_HEADERS` ou `CORS_ALLOW_METHODS`, vérifier qu’ils incluent respectivement `authorization`, `content-type` et les méthodes réellement utilisées (`GET`, `POST`, `OPTIONS`, et autres si nécessaires). Les valeurs par défaut de `django-cors-headers` incluent ces en-têtes et méthodes.

L’application Web utilise actuellement un jeton dans l’en-tête `Authorization: Token …`; elle n’a donc pas besoin d’autoriser les cookies cross-site pour ce parcours. Si l’authentification par cookie est également voulue, configurer les credentials et le CSRF explicitement; CORS et CSRF sont deux mécanismes distincts.

### Vérification après déploiement

Rejouer le prévol avec l’origine réelle du site Web :

```bash
curl -i -X OPTIONS \
  -H 'Origin: https://<origine-web-de-production>' \
  -H 'Access-Control-Request-Method: GET' \
  -H 'Access-Control-Request-Headers: authorization,content-type' \
  'https://ledevfreelance.pythonanywhere.com/api/v1/documents/'
```

Le navigateur doit recevoir un `Access-Control-Allow-Origin` correspondant à l’origine autorisée, ainsi que les méthodes et en-têtes nécessaires. Puis tester le GET de la liste dans un vrai navigateur et confirmer que la console n’indique plus d’erreur CORS. Faire également un prévol `OPTIONS` sur `/api/mobile/documents/{document_id}/download/` si le navigateur appelle cette route avec l’en-tête `Authorization`.

## 2. HTTP 500 : changement de mot de passe

Le schéma OpenAPI indique que `POST /api/v1/users/auth/password/change/` appelle `Django Auth SetPasswordForm.save()`. Il requiert `new_password1` et `new_password2`, autorise `tokenAuth` ou `cookieAuth`, et limite ces champs à 128 caractères. Le client envoie déjà ces deux champs; il applique aussi la limite de longueur. Les informations disponibles ne démontrent donc pas une erreur de nommage du corps.

La correction exacte dépend de la traceback : dans PythonAnywhere, ouvrir l’onglet **Web → Error log**, retrouver l’exception au moment de reproduire le 500 et vérifier la pile jusqu’à la vue/formulaire responsable. Contrôler notamment l’utilisateur authentifié transmis à la vue, l’exécution de `SetPasswordForm.save()`, les validateurs configurés, l’écriture en base et les signaux déclenchés après sauvegarde. Ces éléments sont des pistes de diagnostic, pas des causes établies.

Les erreurs attendues de validation (mots de passe différents ou rejetés par les validateurs) devraient être renvoyées comme erreurs client structurées plutôt que comme HTTP 500. Une fois la cause identifiée, ajouter des tests de régression : changement accepté pour un utilisateur authentifié, nouveau mot de passe utilisable ensuite, et réponses de validation non-500 pour un mot de passe invalide ou une confirmation différente. Ne jamais journaliser les mots de passe ni les jetons.

**Élément nécessaire pour confirmer le correctif :** la traceback PythonAnywhere correspondant à une reproduction récente. Sans cette traceback, aucune correction de code plus précise ne peut être justifiée.

## 3. Lecture et téléchargement mobile : contrat à confirmer

Un GET public de la fiche documentaire répond HTTP 200. En revanche, `GET /api/mobile/documents/{document_id}/download/` sans jeton a répondu HTTP 401 avec « Authentication credentials were not provided. »; le schéma OpenAPI déclare cette route protégée par `tokenAuth`. Ce résultat confirme le contrôle d’authentification, mais ne valide pas un téléchargement avec un compte connecté.

L’utilisateur avait précédemment observé un HTTP 400 contenant une clé JSON `license`. La valeur exacte de cette erreur n’a pas été fournie. Le schéma expose `POST /api/mobile/documents/{document_id}/license/`, mais ne décrit ni son corps, ni sa réponse, ni sa sémantique. Le client tente désormais ce POST sans corps une fois après une erreur contenant `license`, puis réessaie le GET. Ce comportement est une tentative best-effort non testée sur le serveur.

Merci de confirmer le contrat attendu pour les deux opérations :

- Si le téléchargement exige une licence, préciser le corps attendu pour le POST, sa réponse et son code HTTP, les conditions de création/renouvellement, et si un consentement utilisateur est nécessaire.
- Préciser le statut et le schéma JSON attendus lorsque la licence manque ou est expirée, afin que l’application distingue ce cas des erreurs d’authentification et des erreurs serveur.
- Après authentification, vérifier que le GET renvoie bien les octets PDF, le bon `Content-Type` (par exemple `application/pdf`) et un statut de succès, ou documenter un autre format de lecture.

Pour une validation réelle, utiliser un compte de test et un jeton à ne pas partager dans un rapport ou un canal public. Le client mobile doit envoyer `Authorization: Token <jeton>`; le test précédent sans jeton ne permettait pas d’aller plus loin.

## Résultats des vérifications côté client

- `GET /api/v1/documents/` et le détail public d’un document : HTTP 200 en requêtes directes; CORS absent pour les origines de test.
- Prévols `OPTIONS` de la liste et du téléchargement : HTTP 200, mais sans en-têtes `Access-Control-Allow-*` requis par le navigateur.
- Navigateur sur l’export Web : l’interface s’affiche, puis le catalogue indique une erreur réseau; le parcours Web de lecture/téléchargement n’est donc pas validé.
- Téléchargement mobile sans jeton : HTTP 401; aucun PDF n’a été reçu.
- Export Android JavaScript avec `--no-bytecode` : réussi. L’export Android par défaut a échoué lors de la génération du bytecode Hermes dans l’environnement de test; aucun émulateur ou appareil Android n’était disponible.

## Références

- [Schéma OpenAPI CongoLibs](https://ledevfreelance.pythonanywhere.com/api/schema/?format=json)
- [Documentation Swagger CongoLibs](https://ledevfreelance.pythonanywhere.com/api/docs/)
- [Django REST Framework — AJAX, CSRF et CORS](https://www.django-rest-framework.org/topics/ajax-csrf-cors/)
- [django-cors-headers — configuration](https://github.com/adamchainz/django-cors-headers#configuration)
- [Aide PythonAnywhere — erreur interne 500](https://help.pythonanywhere.com/pages/InternalServerError/)
- [Documentation Django — sécurité et CORS](https://docs.djangoproject.com/en/6.1/topics/security/)
