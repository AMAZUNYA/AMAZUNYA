# AMAZUNYA — Prototype PWA responsive

Prototype interactif **front-end**, basé sur le logo original fourni par le porteur du projet.

## Démarrer

Prérequis : Python 3 (aucune dépendance npm requise).

```bash
cd amazunya-pwa
python3 -m http.server 8080
```

Ouvrir http://localhost:8080 dans un navigateur. Ne pas ouvrir `index.html` directement en `file://` (les modules JavaScript et le service worker requièrent un serveur HTTP). Pour un test mobile depuis un autre appareil, publier le projet sur un hébergement HTTPS ou configurer un environnement local sécurisé.

## Fonctionnalités du prototype

- Accueil responsive, identité visuelle AMAZUNYA, navigation ordinateur et mobile.
- Annuaire Pro filtrable et recherchable, avec ouverture de conversations démo.
- Marketplace avec produits fictifs, catégories et fiches de présentation.
- Espace Communauté avec événements fictifs.
- Messagerie simulée, enregistrée dans le navigateur via `localStorage`.
- Profil modifiable, sauvegardé dans le navigateur via `localStorage`.
- Manifeste PWA, icônes générées depuis le logo transmis, service worker pour les ressources de base hors connexion après première visite.

**Aucune donnée, transaction ou conversation réelle** : le prototype ne contient aucun backend ni authentification. Ne pas saisir de données sensibles ou personnelles réelles dans cette démo.

## Organisation

```text
amazunya-pwa/
├── index.html                 # Shell HTML, navigation, conteneurs
├── styles.css                 # Charte graphique responsive
├── manifest.webmanifest       # Métadonnées PWA
├── sw.js                      # Cache de fichiers statiques
├── assets/
│   ├── amazunya-logo.jpg      # Logo original transmis
│   ├── icon-192.png           # Icône PWA
│   └── icon-512.png           # Icône PWA
└── src/
    ├── data.js               # Fixtures de démonstration
    └── main.js               # Routeur, filtres, interactions
```

## Architecture proposée pour le MVP de production

- Frontend : Next.js / React, TypeScript, composants partagés, i18n et accessibilité.
- API : NestJS (monolithe modulaire) ou backend équivalent.
- Base de données : PostgreSQL, migrations, index métier et localisation.
- Stockage images : service objet compatible S3 avec contrôle d'accès.
- Authentification : fournisseur géré / OIDC, vérification d'adresse email, gestion des rôles, sessions sécurisées.
- Recherche : PostgreSQL pour démarrer ; service spécialisé si nécessaire.
- Modules métier : `accounts`, `profiles`, `organizations`, `categories`, `locations`, `listings`, `service-requests`, `quotes`, `conversations`, `events`, `moderation`, `notifications`, `subscriptions`.
- Exploitation : CI/CD, logs sans données sensibles, sauvegardes, monitoring, politique de rétention et gestion des incidents.

### Exemple d'API prévue (non implémentée dans ce prototype)

```text
GET    /api/v1/professionals?query=&city=&category=
GET    /api/v1/professionals/:id
POST   /api/v1/service-requests
POST   /api/v1/quotes
GET    /api/v1/listings
POST   /api/v1/listings
GET    /api/v1/events
GET    /api/v1/conversations
POST   /api/v1/conversations/:id/messages
GET    /api/v1/me
PATCH  /api/v1/me
POST   /api/v1/reports
```

### Schéma de données minimal

- `users(id, email, created_at)`
- `profiles(user_id, display_name, city, bio, visibility)`
- `organizations(id, owner_id, name, type, verification_status)`
- `professional_profiles(id, organization_id, category_id, location_id, description)`
- `categories(id, label, parent_id)`
- `locations(id, country_code, city, latitude, longitude)`
- `listings(id, organization_id, category_id, title, status, created_at)`
- `service_requests(id, requester_id, category_id, location_id, description, status)`
- `quotes(id, request_id, provider_id, amount, status)`
- `conversations(id, created_at)` and `conversation_members(conversation_id, user_id)`
- `messages(id, conversation_id, sender_id, content, created_at)`
- `events(id, organizer_id, title, starts_at, location_id, status)`
- `reports(id, reporter_id, target_type, target_id, status)`
- `audit_logs(id, actor_id, action, timestamp)`

Les permissions doivent être vérifiées **côté serveur** ; l'accès aux messages doit être réservé aux membres autorisés de la conversation. Validation des entrées, limitation de débit, traitement des signalements et exigences RGPD/DSA avant mise en production.

## Prochaines étapes

1. Entretiens et test terrain des parcours Pro/Services.
2. Validation des maquettes, catégories, critères de recherche, termes multilingues.
3. Spécification des rôles, cas d'utilisation, états d'erreur, modération et critères de recette.
4. Backend de staging : comptes réels, profils, fiches pro, devis et messagerie.
5. Tests automatiques (accessibilité, sécurité, intégration), recette et déploiement HTTPS.
6. Paiements et marketplace transactionnelle uniquement dans un lot ultérieur.

## Limites

Ce prototype est destiné à valider l'interface et les interactions. Les commerces, événements et profils sont inventés. Il n'existe ici ni comptes utilisateurs sécurisés, ni stockage serveur, ni mise en relation réelle, ni commande, ni paiement, ni avis vérifiés.
