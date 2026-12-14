# Mettre le frontend sur GitHub (3 membres, 2 branches chacune)

Règle : **chaque membre fait ses commits depuis SON ordinateur et SON compte GitHub.**
Chaque membre garde une copie du dossier `findit-frontend` (le zip) pour y prendre ses fichiers.

---

## A. Rayane : créer le dépôt (une seule fois)

1. Sur github.com : **+ → New repository** → nom `findit-frontend`, sans README → **Create**.
2. **Settings → Collaborators** : ajouter **Asma**, **Widad** et **le professeur**.
3. Dans un nouveau dossier vide `findit-frontend` (terminal VS Code) :
```bash
git clone https://github.com/COMPTE-RAYANE/findit-frontend.git
cd findit-frontend
```
4. Copier depuis le zip **seulement** ces fichiers et dossiers :
`package.json`, `vite.config.js`, `index.html`, `.gitignore`, `.env`, `README.md`, `GUIDE_GITHUB.md`,
`public/`, `.vscode/`, `src/main.js`, `src/App.vue`, `src/style.css`, `src/assets/`, `src/utils/`,
`src/components/BarrePagination.vue`, `src/components/MessageAlerte.vue`,
`src/components/BadgeStatut.vue`, `src/components/PiedDePage.vue`, `src/views/NotFoundView.vue`
```bash
git add .
git commit -m "Initialisation du projet Vue (Vite, Bootstrap, Pinia, Axios)"
git push -u origin main
```

---

## B. Pour chaque branche (tout le monde fait pareil)

1. Se mettre à jour :
```bash
git checkout main
git pull
```
2. Créer la branche :
```bash
git checkout -b NOM-DE-LA-BRANCHE
```
3. Copier **ses fichiers** depuis le zip (voir la liste C) au même endroit dans le dossier cloné.
4. Enregistrer et envoyer :
```bash
git add .
git commit -m "MESSAGE"
git push -u origin NOM-DE-LA-BRANCHE
```
5. Sur GitHub : **Compare & pull request** → **Create pull request** → **Merge pull request**.

---

## C. Qui fait quoi

### Asma
**Branche 1 : `asma/authentification`** — message : `Authentification JWT, store auth et protection des routes`
- `src/services/http.js`, `src/services/UserServices.js`
- `src/stores/userStore.js`
- `src/router/`
- `src/components/NavBar.vue`
- `src/views/ConnexionView.vue`, `src/views/InscriptionView.vue`
- `backend-modifications/`

**Branche 2 : `asma/roles-utilisateurs`** — message : `Profil et pages admin roles et utilisateurs`
- `src/services/RoleServices.js`, `src/services/UtilisateurServices.js`
- `src/stores/role.js`, `src/stores/utilisateur.js`
- `src/views/ProfilView.vue`, `src/views/admin/RolesView.vue`, `src/views/admin/UtilisateursView.vue`

### Widad
**Branche 1 : `widad/categories`** — message : `CRUD categories : service, store et page`
- `src/services/CategorieServices.js`
- `src/stores/categorie.js`
- `src/views/admin/CategoriesView.vue`

**Branche 2 : `widad/objets-photos`** — message : `CRUD objets et photos : services, stores et pages`
- `src/services/ObjetServices.js`, `src/services/PhotoServices.js`
- `src/stores/objet.js`, `src/stores/photo.js`
- `src/views/ObjetsView.vue`, `src/views/ObjetDetailView.vue`

### Rayane
**Branche 1 : `rayane/lieux`** — message : `CRUD lieux : service, store et page`
- `src/services/LieuServices.js`
- `src/stores/lieu.js`
- `src/views/admin/LieuxView.vue`

**Branche 2 : `rayane/declarations-reclamations`** — message : `Accueil, declarations et reclamations`
- `src/services/DeclarationServices.js`, `src/services/ReclamationServices.js`
- `src/stores/declaration.js`, `src/stores/reclamation.js`
- `src/views/HomeView.vue`, `src/components/CarteDeclaration.vue`
- `src/views/DeclarationsView.vue`, `src/views/DeclarationFormView.vue`, `src/views/DeclarationDetailView.vue`
- `src/views/ReclamationsView.vue`

---

## D. Lancer le projet (quand tout est fusionné)
1. Backend : appliquer `backend-modifications/LISEZ-MOI.md`, puis `node server.js` (port 3001).
2. Frontend :
```bash
git checkout main
git pull
npm install
npm run dev
```
3. Ouvrir http://localhost:3000

Si `npm install` affiche une erreur `ERESOLVE`, faire : `npm install --legacy-peer-deps`

## Vérifier
GitHub → **Insights → Network** : 6 branches (2 par membre) et leurs fusions.
