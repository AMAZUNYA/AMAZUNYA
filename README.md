# AMAZUNYA — PWA bêta V3.2

Site : https://amazunya.github.io/AMAZUNYA/

Application statique HTML/CSS/JavaScript, hébergée sur GitHub Pages et connectée à Supabase. L'identité visuelle et le logo original AMAZUNYA sont conservés.

## Fonctionnalités réellement intégrées

- Inscription et connexion par e-mail avec **Supabase Auth**, session persistante et déconnexion.
- Profil personnel sauvegardé dans `public.profiles` : nom, catégorie de compte, ville, activité, présentation et site web.
- Publication **volontaire** d'un profil professionnel/association ; privé par défaut.
- Annuaire public `professional_directory` filtrable par nom, ville ou activité. Adresse e-mail jamais présentée.
- Marketplace V3.2 : création de **produits et services**, brouillons privés, publication, consultation, modification et suppression de ses propres annonces.
- Recherche des annonces, séparation produits/services, prix facultatif en EUR, aucune transaction financière.
- Interface responsive et PWA avec service worker, manifeste, logo et icônes.
- Les événements de communauté et les conversations sont **toujours des démonstrations locales**, et ne représentent pas des services réels.

## Structure

- `index.html`, `styles.css`, `sw.js`, `manifest.webmanifest`
- `src/main.js` — navigation et authentification
- `src/supabase-client.js`, `src/supabase-config.js` — connexion au projet Supabase avec clé **publishable uniquement**
- `src/profiles-v31.js` — profils persistants, annuaire
- `src/listings-v32.js` — annonces, brouillons, gestion par propriétaire
- `src/data.js` — exemples exclusivement pour les rubriques encore en démonstration
- `assets/` — logo et icônes

## Base de données et sécurité

Le projet Supabase relié au site dispose des tables `public.profiles` et `public.listings`, et de la vue `public.professional_directory` avec `security_invoker=true`.

Row Level Security (RLS) protège les données :
- Profil privé visible/modifiable uniquement par son propriétaire ; profil public visible par tous seulement après consentement.
- Annonces en brouillon visibles uniquement par leur auteur.
- Annonces publiées visibles en lecture publique.
- Seul un utilisateur connecté peut créer une annonce et seul son auteur peut la modifier ou supprimer.
- Le navigateur n'embarque **aucune clé service_role ni secret**.

**Important :** Les profils et annonces publics sont des contenus publiés par les utilisateurs. Leur exactitude n'est pas vérifiée par AMAZUNYA.

## Tester V3.2

1. Ouvrir https://amazunya.github.io/AMAZUNYA/#auth, confirmer son adresse e-mail et se connecter.
2. Ouvrir `#profile`, renseigner l'activité puis enregistrer ; cocher la publication uniquement si souhaitée.
3. Vérifier la fiche dans `#pro`.
4. Ouvrir `#market`, créer une annonce en brouillon, puis la publier.
5. Vérifier la consultation publique depuis une fenêtre privée, la modification et la suppression de sa propre annonce.
6. Sur un navigateur où l'ancienne PWA reste visible, actualiser la page en forçant le chargement réseau (Ctrl+F5).

Ces étapes décrivent la **recette manuelle à réaliser** ; l'enregistrement de fichiers dans GitHub et les contrôles SQL ne prouvent pas à eux seuls que les parcours complets ont réussi dans un vrai navigateur.

## Démarrage local

Depuis la racine du dépôt :

```bash
python3 -m http.server 8080
```

Puis ouvrir http://localhost:8080. Ne pas lancer le site avec `file://`.

## Limites avant lancement commercial

- Les paiements, commandes, remboursements et commissions ne sont pas implémentés.
- Les échanges privés et les événements ne sont pas encore reliés à Supabase.
- Pas de contrôle d'identité des professionnels, de modération/signalement complet, ni de système d'évaluation fiable.
- Le dispositif RGPD, les mentions légales/CGU, la gestion des signalements et les procédures d'exploitation doivent être définis avant un lancement public élargi.
- L'analyseur de sécurité Supabase signale que la protection contre les mots de passe compromis est désactivée. L'activer depuis le tableau de bord Auth si elle est disponible dans le projet.
- Un test de bout en bout dans le navigateur et la confirmation du déploiement GitHub Pages de la dernière révision restent nécessaires.

Ne pas placer de données privées ou de secrets dans le code source public.
