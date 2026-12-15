<script setup>
import { ref, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '../stores/userStore'
import { estVide, emailValide } from '../utils/validations'
import { messageErreur } from '../utils/erreurs'
import MessageAlerte from '../components/MessageAlerte.vue'

const auth = useUserStore()
const router = useRouter()
const route = useRoute()

const formulaire = reactive({ email: '', password: '' })
const erreurs = reactive({})
const erreurServeur = ref('')
const envoi = ref(false)

function validerFormulaire() {
  erreurs.email = estVide(formulaire.email) ? "L'email est obligatoire"
    : !emailValide(formulaire.email) ? 'Adresse email invalide' : ''
  erreurs.password = estVide(formulaire.password) ? 'Le mot de passe est obligatoire' : ''
  return !erreurs.email && !erreurs.password
}

async function seConnecter() {
  erreurServeur.value = ''
  if (!validerFormulaire()) return

  envoi.value = true
  try {
    await auth.connexion(formulaire.email, formulaire.password)
    // retour a la page demandee avant la connexion (ou l'accueil)
    router.push(route.query.redirection || '/')
  } catch (error) {
    erreurServeur.value = messageErreur(error)
  } finally {
    envoi.value = false
  }
}
</script>

<template>
  <div class="card shadow-sm mx-auto formulaire-centre">
    <div class="card-body p-4">
      <h1 class="h3 mb-3 text-center">Connexion</h1>
      <MessageAlerte v-if="route.query.expire" type="warning" message="Votre session a expiré, reconnectez-vous." />
      <MessageAlerte :message="erreurServeur" />

      <form @submit.prevent="seConnecter" novalidate>
        <div class="mb-3">
          <label for="email" class="form-label">Email</label>
          <input id="email" v-model="formulaire.email" type="email" class="form-control"
            :class="{ 'is-invalid': erreurs.email }" autocomplete="email" />
          <div class="invalid-feedback">{{ erreurs.email }}</div>
        </div>
        <div class="mb-3">
          <label for="password" class="form-label">Mot de passe</label>
          <input id="password" v-model="formulaire.password" type="password" class="form-control"
            :class="{ 'is-invalid': erreurs.password }" autocomplete="current-password" />
          <div class="invalid-feedback">{{ erreurs.password }}</div>
        </div>
        <button type="submit" class="btn btn-primary w-100" :disabled="envoi">
          <span v-if="envoi" class="spinner-border spinner-border-sm"></span> Se connecter
        </button>
      </form>

      <p class="text-center mt-3 mb-0">
        Pas encore de compte ? <RouterLink to="/inscription">Inscrivez-vous</RouterLink>
      </p>
    </div>
  </div>
</template>
