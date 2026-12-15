<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/userStore'
import { useUtilisateurStore } from '../stores/utilisateur'
import { estVide, emailValide, telephoneValide } from '../utils/validations'
import { messageErreur } from '../utils/erreurs'
import MessageAlerte from '../components/MessageAlerte.vue'

const auth = useUserStore()
const utilisateurStore = useUtilisateurStore()
const router = useRouter()

const formulaire = reactive({ nom: '', prenom: '', email: '', telephone: '', password: '' })
const erreurs = reactive({})
const message = ref('')
const erreurServeur = ref('')

onMounted(async () => {
  try {
    const utilisateur = await utilisateurStore.getById(auth.utilisateur?.id_utilisateur)
    formulaire.nom = utilisateur.nom
    formulaire.prenom = utilisateur.prenom
    formulaire.email = utilisateur.email
    formulaire.telephone = utilisateur.telephone || ''
  } catch (error) {
    erreurServeur.value = messageErreur(error)
  }
})

function validerFormulaire() {
  erreurs.nom = estVide(formulaire.nom) ? 'Le nom est obligatoire' : ''
  erreurs.prenom = estVide(formulaire.prenom) ? 'Le prénom est obligatoire' : ''
  erreurs.email = !emailValide(formulaire.email) ? 'Adresse email invalide' : ''
  erreurs.telephone = !telephoneValide(formulaire.telephone) ? 'Le téléphone doit contenir 10 chiffres' : ''
  erreurs.password = formulaire.password && formulaire.password.length < 8
    ? 'Le mot de passe doit contenir au moins 8 caractères' : ''
  return Object.values(erreurs).every(e => !e)
}

async function enregistrer() {
  message.value = ''
  erreurServeur.value = ''
  if (!validerFormulaire()) return

  try {
    const donnees = { nom: formulaire.nom, prenom: formulaire.prenom, email: formulaire.email, telephone: formulaire.telephone }
    if (formulaire.password) donnees.password = formulaire.password // seulement si on le change

    await utilisateurStore.modifier(auth.utilisateur?.id_utilisateur, donnees)
    auth.mettreAJour({ nom: donnees.nom, prenom: donnees.prenom, email: donnees.email, telephone: donnees.telephone })
    formulaire.password = ''
    message.value = 'Profil mis à jour'
  } catch (error) {
    erreurServeur.value = messageErreur(error)
  }
}

async function supprimerCompte() {
  if (!confirm('Supprimer définitivement votre compte ?')) return
  try {
    await utilisateurStore.supprimer(auth.utilisateur?.id_utilisateur)
    auth.deconnexion()
    router.push('/')
  } catch (error) {
    erreurServeur.value = messageErreur(error)
  }
}
</script>

<template>
  <div class="card shadow-sm mx-auto" style="max-width: 640px">
    <div class="card-body p-4">
      <h1 class="h3 mb-1"><font-awesome-icon icon="circle-user" /> Mon profil</h1>
      <p class="text-muted">
        Rôle(s) : {{ auth.utilisateur?.roles?.length ? auth.utilisateur.roles.join(', ') : 'Utilisateur' }}
      </p>
      <MessageAlerte :message="message" type="success" />
      <MessageAlerte :message="erreurServeur" />

      <form @submit.prevent="enregistrer" novalidate class="row g-3">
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
          <input id="telephone" v-model="formulaire.telephone" class="form-control" :class="{ 'is-invalid': erreurs.telephone }" />
          <div class="invalid-feedback">{{ erreurs.telephone }}</div>
        </div>
        <div class="col-12">
          <label for="password" class="form-label">Nouveau mot de passe <span class="text-muted">(laisser vide pour ne pas changer)</span></label>
          <input id="password" v-model="formulaire.password" type="password" class="form-control" :class="{ 'is-invalid': erreurs.password }" />
          <div class="invalid-feedback">{{ erreurs.password }}</div>
        </div>
        <div class="col-12 d-flex flex-wrap gap-2 justify-content-between">
          <button type="submit" class="btn btn-primary">Enregistrer</button>
          <button type="button" class="btn btn-outline-danger" @click="supprimerCompte">Supprimer mon compte</button>
        </div>
      </form>
    </div>
  </div>
</template>
