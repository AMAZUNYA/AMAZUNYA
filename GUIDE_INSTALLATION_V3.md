# AMAZUNYA V3 — GitHub Pages + Supabase Auth

## Avant toute chose
- Sauvegardez votre dépôt actuel (Code > Download ZIP).
- Le paquet V3 contient une **version complète** reconstruite à partir de la V2.1 fournie dans cette conversation.
- Votre site reste une démonstration hors authentification : messages, profils éditables et annonces sont fictifs.

## Étape A — Configurer Supabase
1. Dans Supabase > Authentication > URL Configuration, Site URL : `https://amazunya.github.io/AMAZUNYA/`.
2. Ajoutez la Redirect URL `https://amazunya.github.io/AMAZUNYA/**`.
3. Dans Authentication > Sign In / Providers, activez Email et Confirm email.
4. Dans Project Settings > API Keys ou Connect, copiez uniquement l'URL et la **publishable key** (commençant par `sb_publishable_`).

## Étape B — Mettre à jour le fichier de configuration
Éditez `src/supabase-config.js` et remplacez les deux valeurs `REMPLACER_...` par les valeurs publiques de votre projet. N'ajoutez **jamais** de secret ni de clé `service_role` à GitHub.

## Étape C — Publier sur GitHub
1. Dans le dépôt `AMAZUNYA/AMAZUNYA`, téléversez **les fichiers et les dossiers**, pas le ZIP, en préservant les chemins : `assets/...`, `src/...`, etc. Pour éviter l'aplatissement de l'arborescence, utilisez GitHub Desktop ou Git si le glisser-déposer supprime les dossiers.
2. Vérifiez que `src/main.js`, `src/data.js`, `src/supabase-client.js`, `src/supabase-config.js`, `assets/amazunya-logo.jpg` existent.
3. Commit changes. Attendez l'achèvement de la publication sous Actions.
4. Ouvrez `https://amazunya.github.io/AMAZUNYA/#auth`.

## Étape D — Tester
- Créez un compte avec **votre e-mail** et un mot de passe neuf, différent de ceux de vos autres services.
- Ouvrez le message de confirmation, confirmez et retournez sur AMAZUNYA.
- Testez connexion, rafraîchissement de la page, et déconnexion.
- Dans Supabase > Authentication > Users, vérifiez la présence de l'utilisateur.

## Limites / sécurité
Cette version ne crée pas de table `profiles` et n'installe aucune règle RLS. Elle utilise seulement Supabase Auth et les métadonnées d'authentification (`display_name`, `account_type`), qui ne sont pas un contrôle d'autorisation fiable. Les vrais profils seront ajoutés ensuite dans des tables protégées par RLS.
Le client Supabase est chargé depuis jsDelivr et nécessite une connexion réseau.
Le service worker privilégie le réseau afin de limiter les problèmes de cache, et sert de repli hors ligne pour les fichiers préchargés.
