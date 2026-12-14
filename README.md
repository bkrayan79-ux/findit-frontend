# FindIt — Frontend (Projet partie 2)

Interface web de **FindIt** (objets perdus et trouvés) réalisée avec **Vue.js 3 (Composition API)**.
Elle communique avec le backend FindIt (Express + Sequelize) qui tourne sur le port **3001**.

## Membres du groupe

| Membre | Partie réalisée |
|--------|-----------------|
| Asma | Authentification (login, store, routes protégées), profil, admin Rôles et Utilisateurs |
| Widad | Catégories, Objets et Photos (services, stores, pages) |
| Rayane | Projet de base, Lieux, page d'accueil, Déclarations et Réclamations |

## Technologies
- **Vue 3** (Composition API, `<script setup>`) avec **Vite**
- **Vue Router** : navigation et protection des routes
- **Pinia** : gestion d'état (un store par table + store d'authentification)
- **Axios** : services qui appellent le backend
- **Bootstrap 5** + Font Awesome (icônes) : design responsive (téléphone, tablette, ordinateur)

## Installation

1. Démarrer **MySQL** puis le **backend** (dans le dossier du backend) :
   ```bash
   node server.js
   ```
   Le backend doit afficher `Serveur FindIt démarré sur le port 3001`.
   ⚠️ Appliquer d'abord la petite modification du dossier `backend-modifications/`.
2. Dans le dossier `findit-frontend` :
   ```bash
   npm install
   npm run dev
   ```
3. Ouvrir http://localhost:3000

## Structure

```
src/
├── main.js                 # création de l'application (Pinia, Router, Bootstrap)
├── App.vue                 # barre de navigation + page courante + pied de page
├── router/index.js         # routes et protection (connecté / admin)
├── services/               # appels au backend avec axios (un fichier par table)
│   └── http.js             # instance axios : ajoute le token JWT à chaque requête
├── stores/                 # stores Pinia (userStore + un par table)
├── views/                  # pages
│   └── admin/              # pages réservées à l'administrateur
├── components/             # NavBar, pagination, cartes, badges, messages
└── utils/                  # validations, messages d'erreur, formatage
```

## Pages et CRUD

| Table | Create | Read | Update | Delete | Page |
|---|---|---|---|---|---|
| utilisateurs | Inscription / admin | admin, profil | profil / admin | profil / admin | `/inscription`, `/profil`, `/admin/utilisateurs` |
| roles | ✔ | ✔ | ✔ | ✔ | `/admin/roles` |
| categories | ✔ | ✔ | ✔ | ✔ | `/admin/categories` |
| lieux | ✔ | ✔ | ✔ | ✔ | `/admin/lieux` |
| objets | ✔ | ✔ (liste + détail) | ✔ admin | ✔ admin | `/objets`, `/objets/:id` |
| photos | ✔ | ✔ | ✔ remplacer (admin) | ✔ admin | `/objets/:id` |
| declarations | ✔ | ✔ (liste + détail) | ✔ auteur / admin | ✔ auteur / admin | `/declarations`, `/declarations/nouvelle` |
| reclamations | ✔ | ✔ | ✔ (texte, accepter / refuser) | ✔ | `/declarations/:id`, `/reclamations` |

## Authentification et autorisations
- Connexion : `POST /api/utilisateurs/login` → le token et l'utilisateur sont gardés dans le store `userStore`, rendu persistant avec `pinia-plugin-persistedstate`.
- `services/http.js` ajoute `Authorization: Bearer <token>` à chaque requête.
- Si le token expire (401), l'utilisateur est déconnecté et renvoyé vers la connexion.
- `router/index.js` :
  - `meta.connecte` → il faut être connecté, sinon redirection vers `/connexion` ;
  - `meta.admin` → il faut le rôle **Administrateur**, sinon retour à l'accueil.
- Les boutons Modifier / Supprimer ne s'affichent qu'à l'auteur ou à l'admin.

## Validations
Chaque formulaire est vérifié avant l'envoi (champs obligatoires, email, téléphone à 10 chiffres,
mot de passe de 8 caractères minimum, code postal canadien, date pas dans le futur, images de 5 Mo maximum…).
Les erreurs s'affichent sous chaque champ ; les erreurs du backend s'affichent en haut du formulaire.

## Pagination
Les listes utilisent la pagination du backend (`?page=1&limite=8`) avec le composant `BarrePagination`.
