# CafeShope

Interface de caisse en français, créée avec React et Vite. La carte de démonstration utilise des prix en dirhams marocains (MAD).

## Démarrage

Prérequis : Node.js 20.19+ ou 22.12+ sur une branche LTS.

Depuis `ProjetFE` :

```powershell
npm ci
npm run dev
```

Ouvrir l’URL affichée par Vite, généralement `http://localhost:5173`.

## Fonctionnement

- Filtrer la carte par catégorie et ajouter des articles au panier.
- Modifier les quantités et enregistrer la commande.
- Consulter les commandes enregistrées dans l’historique.

Cette version est autonome : l’historique est enregistré dans le navigateur, pour cette origine uniquement. Il n’y a ni serveur, ni authentification, ni synchronisation entre appareils.

## Vérifications

```powershell
npm run lint
npm run build
```

## Déploiement sur Azure App Service

Le [workflow GitHub Actions](../.github/workflows/azure-app-service.yml) installe les dépendances, lance le lint et compile le frontend pour les pull requests vers `main` et les pushs sur `main`. Seule la branche `main` est déployée, automatiquement après un push ou manuellement depuis **Actions → Frontend CI/CD - Azure App Service → Run workflow**.

1. Dans Azure, créer une **Web App Linux** avec le mode de publication **Code** et la pile **Node.js 24 LTS**. Dans **Configuration → Paramètres généraux**, définir la commande de démarrage :

   ```sh
   pm2 serve /home/site/wwwroot "$PORT" --no-daemon --spa
   ```

   Dans **Variables d’environnement → Paramètres d’application**, définir `SCM_DO_BUILD_DURING_DEPLOYMENT` à `false` : GitHub Actions livre un ZIP déjà compilé, avec `index.html` à sa racine.

2. Créer une [identité Azure avec une fédération OIDC pour GitHub](https://learn.microsoft.com/azure/app-service/deploy-github-actions#manually-set-up-a-github-actions-workflow). Attribuer le rôle **Website Contributor** à cette identité sur la Web App uniquement. Dans l’identifiant fédéré, sélectionner le dépôt `wahidsaidmaroc/EMSI-G2` et la branche `main` (sujet `repo:wahidsaidmaroc/EMSI-G2:ref:refs/heads/main`).
3. Dans GitHub, ouvrir **Settings → Secrets and variables → Actions**. Ajouter la variable `AZURE_WEBAPP_NAME` (le nom de la Web App, sans URL) et les secrets `AZURE_CLIENT_ID`, `AZURE_TENANT_ID` et `AZURE_SUBSCRIPTION_ID` aux valeurs correspondantes dans Azure. Aucun mot de passe ni profil de publication n’est nécessaire.
4. Pousser vers `main`, vérifier que les jobs `build` et `deploy` sont verts, puis ouvrir l’URL de la Web App indiquée dans le portail Azure.
