<script setup>
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/userStore'

const auth = useUserStore()
const router = useRouter()

function seDeconnecter() {
  auth.deconnexion()
  router.push({ name: 'accueil' })
}
</script>

<template>
  <nav class="navbar navbar-expand-lg navbar-dark bg-dark sticky-top">
    <div class="container">
      <RouterLink class="navbar-brand fw-bold" to="/">
        <font-awesome-icon icon="magnifying-glass" /> FindIt
      </RouterLink>

      <!-- Bouton "hamburger" sur petit ecran -->
      <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#menu"
        aria-controls="menu" aria-expanded="false" aria-label="Ouvrir le menu">
        <span class="navbar-toggler-icon"></span>
      </button>

      <div class="collapse navbar-collapse" id="menu">
        <ul class="navbar-nav me-auto">
          <li class="nav-item">
            <RouterLink class="nav-link" to="/" exact-active-class="active">Accueil</RouterLink>
          </li>
          <template v-if="auth.estConnecte">
            <li class="nav-item">
              <RouterLink class="nav-link" to="/declarations" active-class="active">Déclarations</RouterLink>
            </li>
            <li class="nav-item">
              <RouterLink class="nav-link" to="/objets" active-class="active">Objets</RouterLink>
            </li>
            <li class="nav-item">
              <RouterLink class="nav-link" to="/reclamations" active-class="active">Réclamations</RouterLink>
            </li>
            <!-- Menu reserve a l'administrateur -->
            <li v-if="auth.estAdmin" class="nav-item dropdown">
              <a class="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                <font-awesome-icon icon="lock" /> Administration
              </a>
              <ul class="dropdown-menu">
                <li><RouterLink class="dropdown-item" to="/admin/categories">Catégories</RouterLink></li>
                <li><RouterLink class="dropdown-item" to="/admin/lieux">Lieux</RouterLink></li>
                <li><hr class="dropdown-divider" /></li>
                <li><RouterLink class="dropdown-item" to="/admin/utilisateurs">Utilisateurs</RouterLink></li>
                <li><RouterLink class="dropdown-item" to="/admin/roles">Rôles</RouterLink></li>
              </ul>
            </li>
          </template>
        </ul>

        <ul class="navbar-nav">
          <template v-if="auth.estConnecte">
            <li class="nav-item">
              <RouterLink class="btn btn-primary btn-sm my-1 me-lg-2" to="/declarations/nouvelle">
                <font-awesome-icon icon="circle-plus" /> Déclarer un objet
              </RouterLink>
            </li>
            <li class="nav-item dropdown">
              <a class="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                <font-awesome-icon icon="circle-user" /> {{ auth.nomComplet }}
              </a>
              <ul class="dropdown-menu dropdown-menu-end">
                <li><RouterLink class="dropdown-item" to="/profil">Mon profil</RouterLink></li>
                <li><button class="dropdown-item text-danger" @click="seDeconnecter">Déconnexion</button></li>
              </ul>
            </li>
          </template>
          <template v-else>
            <li class="nav-item"><RouterLink class="nav-link" to="/connexion">Connexion</RouterLink></li>
            <li class="nav-item">
              <RouterLink class="btn btn-primary btn-sm my-1" to="/inscription">Inscription</RouterLink>
            </li>
          </template>
        </ul>
      </div>
    </div>
  </nav>
</template>
