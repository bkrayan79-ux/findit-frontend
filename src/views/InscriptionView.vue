<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/userStore'
import { estVide, emailValide, telephoneValide } from '../utils/validations'
import { messageErreur } from '../utils/erreurs'
import MessageAlerte from '../components/MessageAlerte.vue'

const auth = useUserStore()
const router = useRouter()

const formulaire = reactive({ nom: '', prenom: '', email: '', telephone: '', password: '', confirmation: '' })
const erreurs = reactive({})
const erreurServeur = ref('')
const envoi = ref(false)

function validerFormulaire() {
  erreurs.nom = estVide(formulaire.nom) ? 'Le nom est obligatoire' : ''
  erreurs.prenom = estVide(formulaire.prenom) ? 'Le prénom est obligatoire' : ''
  erreurs.email = estVide(formulaire.email) ? "L'email est obligatoire"
    : !emailValide(formulaire.email) ? 'Adresse email invalide' : ''
  erreurs.telephone = estVide(formulaire.telephone) ? 'Le téléphone est obligatoire'
    : !telephoneValide(formulaire.telephone) ? 'Le téléphone doit contenir 10 chiffres' : ''
  erreurs.password = formulaire.password.length < 8 ? 'Le mot de passe doit contenir au moins 8 caractères' : ''
  erreurs.confirmation = formulaire.confirmation !== formulaire.password ? 'Les mots de passe ne correspondent pas' : ''

  return Object.values(erreurs).every(e => !e)
}

async function sInscrire() {
  erreurServeur.value = ''
  if (!validerFormulaire()) return

  envoi.value = true
  try {
    const { confirmation, ...donnees } = formulaire
    await auth.inscription(donnees)
    router.push('/')
  } catch (error) {
    erreurServeur.value = messageErreur(error)
  } finally {
    envoi.value = false
  }
}
</script>

<template>
  <div class="card shadow-sm mx-auto" style="max-width: 640px">
    <div class="card-body p-4">
      <h1 class="h3 mb-3 text-center">Créer un compte</h1>
      <MessageAlerte :message="erreurServeur" />

      <form @submit.prevent="sInscrire" novalidate class="row g-3">
        <div class="col-md-6">
          <label for="prenom" class="form-label">Prénom</label>
          <input id="prenom" v-model="formulaire.prenom" class="form-control" :class="{ 'is-invalid': erreurs.prenom }" />
          <div class="invalid-feedback">{{ erreurs.prenom }}</div>
        </div>
        <div class="col-md-6">
          <label for="nom" class="form-label">Nom</label>
          <input id="nom" v-model="formulaire.nom" class="form-control" :class="{ 'is-invalid': erreurs.nom }" />
          <div class="invalid-feedback">{{ erreurs.nom }}</div>
        </div>
        <div class="col-md-6">
          <label for="email" class="form-label">Email</label>
          <input id="email" v-model="formulaire.email" type="email" class="form-control" :class="{ 'is-invalid': erreurs.email }" />
          <div class="invalid-feedback">{{ erreurs.email }}</div>
        </div>
        <div class="col-md-6">
          <label for="telephone" class="form-label">Téléphone</label>
          <input id="telephone" v-model="formulaire.telephone" type="tel" class="form-control" placeholder="613-555-1234"
            :class="{ 'is-invalid': erreurs.telephone }" />
          <div class="invalid-feedback">{{ erreurs.telephone }}</div>
        </div>
        <div class="col-md-6">
          <label for="password" class="form-label">Mot de passe</label>
          <input id="password" v-model="formulaire.password" type="password" class="form-control" :class="{ 'is-invalid': erreurs.password }" />
          <div class="invalid-feedback">{{ erreurs.password }}</div>
        </div>
        <div class="col-md-6">
          <label for="confirmation" class="form-label">Confirmer le mot de passe</label>
          <input id="confirmation" v-model="formulaire.confirmation" type="password" class="form-control"
            :class="{ 'is-invalid': erreurs.confirmation }" />
          <div class="invalid-feedback">{{ erreurs.confirmation }}</div>
        </div>
        <div class="col-12">
          <button type="submit" class="btn btn-primary w-100" :disabled="envoi">
            <span v-if="envoi" class="spinner-border spinner-border-sm"></span> S'inscrire
          </button>
        </div>
      </form>

      <p class="text-center mt-3 mb-0">Déjà inscrit ? <RouterLink to="/connexion">Connectez-vous</RouterLink></p>
    </div>
  </div>
</template>
