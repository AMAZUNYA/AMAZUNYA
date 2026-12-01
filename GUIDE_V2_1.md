# AMAZUNYA V2.1 — Interface de comptes (maquette)

Cette version conserve la V1 et ajoute les écrans d’inscription et de connexion dans **Mon profil → Créer un compte / Se connecter**.

**Ce qui fonctionne :** la navigation, les onglets, la validation locale des formulaires et les fonctionnalités de démonstration V1.

**Ce qui ne fonctionne PAS :** création de comptes, stockage des mots de passe, connexion, envoi d’e-mails, authentification serveur. Aucune information de formulaire d’inscription/connexion n’est conservée par ce module. N’utilisez pas de vrai mot de passe pour le tester.

## Installation Windows

1. Faites une copie de sauvegarde du dossier `amazunya-pwa`.
2. Dans le ZIP, ouvrez le dossier `AMAZUNYA_V2_1`. Copiez **son contenu** dans votre dossier `amazunya-pwa`, puis autorisez le remplacement des fichiers correspondants.
3. Dans PowerShell, placé dans `amazunya-pwa`, lancez `python -m http.server 8080` si le serveur n'est pas déjà démarré.
4. Ouvrez `http://localhost:8080`. Si l'ancienne version reste affichée, rechargez deux fois avec Ctrl+F5 pour que le service worker PWA se mette à jour.
5. Cliquez sur « Mon profil », puis « Créer un compte / Se connecter ».

## Fichiers modifiés

- `src/main.js` : nouvelle page auth, navigation, gestion des onglets et soumission démo.
- `styles.css` : styles de l'interface auth.
- `sw.js` : mise à jour du cache PWA.
- `index.html` : titre V2.1.
- `GUIDE_V2_1.md` : ce guide.

## Étape suivante

Choisir un fournisseur d'authentification et une base de données, établir les règles d'accès et les tables, puis brancher les formulaires sur des comptes réels. Ne pas stocker de mots de passe dans `localStorage` ni développer un système d'authentification maison.
