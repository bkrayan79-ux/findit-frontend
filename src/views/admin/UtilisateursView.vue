<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useUserStore } from '../../stores/userStore'
import { useUtilisateurStore } from '../../stores/utilisateur'
import { estVide, emailValide, telephoneValide } from '../../utils/validations'
import { messageErreur } from '../../utils/erreurs'
import BarrePagination from '../../components/BarrePagination.vue'
import MessageAlerte from '../../components/MessageAlerte.vue'

const auth = useUserStore()
const utilisateurStore = useUtilisateurStore()

const idEnModification = ref(null)
const formulaire = reactive({ nom: '', prenom: '', email: '', telephone: '', password: '' })
const erreurs = reactive({})
const recherche = ref('')
const page = ref(1)
const parPage = 8
const message = ref('')
const erreur = ref('')

onMounted(async () => {
  try {
    await utilisateurStore.charger()
  } catch (error) {
    erreur.value = messageErreur(error)
  }
})

// Le backend renvoie tous les utilisateurs : on filtre et on pagine ici
const filtres = computed(() => {
  const texte = recherche.value.toLowerCase()
  return utilisateurStore.liste.filter(u =>
    (u.nom + ' ' + u.prenom + ' ' + u.email).toLowerCase().includes(texte)
  )
})
const nbPages = computed(() => Math.max(1, Math.ceil(filtres.value.length / parPage)))
const pageCourante = computed(() => filtres.value.slice((page.value - 1) * parPage, page.value * parPage))

function reinitialiser() {
  idEnModification.value = null
  Object.assign(formulaire, { nom: '', prenom: '', email: '', telephone: '', password: '' })
  Object.keys(erreurs).forEach(cle => (erreurs[cle] = ''))
}

function modifier(u) {
  idEnModification.value = u.id_utilisateur
  Object.assign(formulaire, { nom: u.nom, prenom: u.prenom, email: u.email, telephone: u.telephone || '', password: '' })
}

function validerFormulaire() {
  erreurs.nom = estVide(formulaire.nom) ? 'Le nom est obligatoire' : ''
  erreurs.prenom = estVide(formulaire.prenom) ? 'Le prénom est obligatoire' : ''
  erreurs.email = !emailValide(formulaire.email) ? 'Adresse email invalide' : ''
  erreurs.telephone = !telephoneValide(formulaire.telephone) ? '10 chiffres' : ''
  // mot de passe obligatoire a la creation, optionnel a la modification
  if (!idEnModification.value || formulaire.password) {
    erreurs.password = formulaire.password.length < 8 ? 'Au moins 8 caractères' : ''
  } else {
    erreurs.password = ''
  }
  return Object.values(erreurs).every(e => !e)
}

async function enregistrer() {
  message.value = ''
  erreur.value = ''
  if (!validerFormulaire()) return
  try {
    const donnees = { ...formulaire }
    if (!donnees.password) delete donnees.password
    if (idEnModification.value) {
      await utilisateurStore.modifier(idEnModification.value, donnees)
      message.value = 'Utilisateur modifié'
    } else {
      await utilisateurStore.ajouter(donnees)
      message.value = 'Utilisateur ajouté'
    }
    reinitialiser()
    await utilisateurStore.charger()
  } catch (error) {
    erreur.value = messageErreur(error)
  }
}

async function supprimer(u) {
  if (u.id_utilisateur === auth.utilisateur?.id_utilisateur) {
    erreur.value = 'Vous ne pouvez pas supprimer votre propre compte ici'
    return
  }
  if (!confirm('Supprimer ' + u.prenom + ' ' + u.nom + ' ?')) return
  try {
    await utilisateurStore.supprimer(u.id_utilisateur)
    await utilisateurStore.charger()
    message.value = 'Utilisateur supprimé'
  } catch (error) {
    erreur.value = messageErreur(error)
  }
}
</script>

<template>
  <h1 class="h3 mb-3"><font-awesome-icon icon="users" /> Utilisateurs</h1>
  <MessageAlerte :message="message" type="success" />
  <MessageAlerte :message="erreur" />

  <div class="row g-4">
    <div class="col-lg-4">
      <form class="card card-body shadow-sm" novalidate @submit.prevent="enregistrer">
        <h2 class="h5">{{ idEnModification ? 'Modifier' : 'Ajouter' }} un utilisateur</h2>
        <div class="row g-2">
          <div class="col-6">
            <label for="prenom" class="form-label">Prénom</label>
            <input id="prenom" v-model="formulaire.prenom" class="form-control" :class="{ 'is-invalid': erreurs.prenom }" />
            <div class="invalid-feedback">{{ erreurs.prenom }}</div>
          </div>
          <div class="col-6">
            <label for="nom" class="form-label">Nom</label>
            <input id="nom" v-model="formulaire.nom" class="form-control" :class="{ 'is-invalid': erreurs.nom }" />
            <div class="invalid-feedback">{{ erreurs.nom }}</div>
          </div>
          <div class="col-12">
            <label for="email" class="form-label">Email</label>
            <input id="email" v-model="formulaire.email" type="email" class="form-control" :class="{ 'is-invalid': erreurs.email }" />
            <div class="invalid-feedback">{{ erreurs.email }}</div>
          </div>
          <div class="col-12">
            <label for="telephone" class="form-label">Téléphone</label>
            <input id="telephone" v-model="formulaire.telephone" class="form-control" :class="{ 'is-invalid': erreurs.telephone }" />
            <div class="invalid-feedback">{{ erreurs.telephone }}</div>
          </div>
          <div class="col-12">
            <label for="password" class="form-label">
              Mot de passe <span v-if="idEnModification" class="text-muted small">(vide = inchangé)</span>
            </label>
            <input id="password" v-model="formulaire.password" type="password" class="form-control" :class="{ 'is-invalid': erreurs.password }" />
            <div class="invalid-feedback">{{ erreurs.password }}</div>
          </div>
        </div>
        <div class="d-flex gap-2 mt-3">
          <button type="submit" class="btn btn-primary">Enregistrer</button>
          <button v-if="idEnModification" type="button" class="btn btn-outline-secondary" @click="reinitialiser">Annuler</button>
        </div>
      </form>
    </div>

    <div class="col-lg-8">
      <input v-model="recherche" class="form-control mb-3" placeholder="Rechercher par nom ou email..." @input="page = 1" />
      <div class="table-responsive">
        <table class="table table-striped align-middle bg-white shadow-sm">
          <thead><tr><th>#</th><th>Nom</th><th>Email</th><th>Téléphone</th><th class="text-end">Actions</th></tr></thead>
          <tbody>
            <tr v-for="u in pageCourante" :key="u.id_utilisateur">
              <td>{{ u.id_utilisateur }}</td>
              <td>{{ u.prenom }} {{ u.nom }}</td>
              <td>{{ u.email }}</td>
              <td>{{ u.telephone }}</td>
              <td class="text-end text-nowrap">
                <button class="btn btn-outline-secondary btn-sm me-1" @click="modifier(u)"><font-awesome-icon icon="pen" /></button>
                <button class="btn btn-outline-danger btn-sm" @click="supprimer(u)"><font-awesome-icon icon="trash" /></button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <BarrePagination :page="page" :nb-pages="nbPages" @changer="n => (page = n)" />
    </div>
  </div>
</template>
