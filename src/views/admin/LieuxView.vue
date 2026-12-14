<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useLieuStore } from '../../stores/lieu'
import { estVide, codePostalValide } from '../../utils/validations'
import { messageErreur } from '../../utils/erreurs'
import BarrePagination from '../../components/BarrePagination.vue'
import MessageAlerte from '../../components/MessageAlerte.vue'

const lieuStore = useLieuStore()

const idEnModification = ref(null)
const formulaire = reactive({ nom: '', adresse: '', ville: '', code_postal: '' })
const erreurs = reactive({})
const message = ref('')
const erreur = ref('')

onMounted(async () => {
  try {
    await lieuStore.charger(1)
  } catch (error) {
    erreur.value = messageErreur(error)
  }
})

function reinitialiser() {
  idEnModification.value = null
  Object.assign(formulaire, { nom: '', adresse: '', ville: '', code_postal: '' })
  Object.keys(erreurs).forEach(cle => (erreurs[cle] = ''))
}

function modifier(lieu) {
  idEnModification.value = lieu.id_lieu
  Object.assign(formulaire, {
    nom: lieu.nom, adresse: lieu.adresse || '', ville: lieu.ville || '', code_postal: lieu.code_postal || ''
  })
}

function validerFormulaire() {
  erreurs.nom = estVide(formulaire.nom) ? 'Le nom est obligatoire' : formulaire.nom.length > 100 ? 'Maximum 100 caractères' : ''
  erreurs.adresse = formulaire.adresse.length > 255 ? 'Maximum 255 caractères' : ''
  erreurs.ville = formulaire.ville.length > 100 ? 'Maximum 100 caractères' : ''
  erreurs.code_postal = formulaire.code_postal && !codePostalValide(formulaire.code_postal) ? 'Format : K1A 0B1' : ''
  return Object.values(erreurs).every(e => !e)
}

async function enregistrer() {
  message.value = ''
  erreur.value = ''
  if (!validerFormulaire()) return
  try {
    const donnees = { ...formulaire, code_postal: formulaire.code_postal.toUpperCase() }
    if (idEnModification.value) {
      await lieuStore.modifier(idEnModification.value, donnees)
      message.value = 'Lieu modifié'
    } else {
      await lieuStore.ajouter(donnees)
      message.value = 'Lieu ajouté'
    }
    reinitialiser()
    await lieuStore.charger()
  } catch (error) {
    erreur.value = messageErreur(error)
  }
}

async function supprimer(lieu) {
  if (!confirm('Supprimer le lieu « ' + lieu.nom + ' » ?')) return
  try {
    await lieuStore.supprimer(lieu.id_lieu)
    await lieuStore.charger()
    message.value = 'Lieu supprimé'
  } catch (error) {
    erreur.value = messageErreur(error)
  }
}
</script>

<template>
  <h1 class="h3 mb-3"><font-awesome-icon icon="location-dot" /> Lieux</h1>
  <MessageAlerte :message="message" type="success" />
  <MessageAlerte :message="erreur" />

  <div class="row g-4">
    <div class="col-lg-4">
      <form class="card card-body shadow-sm" novalidate @submit.prevent="enregistrer">
        <h2 class="h5">{{ idEnModification ? 'Modifier' : 'Ajouter' }} un lieu</h2>
        <div class="mb-2">
          <label for="nom" class="form-label">Nom</label>
          <input id="nom" v-model="formulaire.nom" class="form-control" placeholder="ex: Cafétéria" :class="{ 'is-invalid': erreurs.nom }" />
          <div class="invalid-feedback">{{ erreurs.nom }}</div>
        </div>
        <div class="mb-2">
          <label for="adresse" class="form-label">Adresse</label>
          <input id="adresse" v-model="formulaire.adresse" class="form-control" :class="{ 'is-invalid': erreurs.adresse }" />
          <div class="invalid-feedback">{{ erreurs.adresse }}</div>
        </div>
        <div class="row g-2 mb-3">
          <div class="col-7">
            <label for="ville" class="form-label">Ville</label>
            <input id="ville" v-model="formulaire.ville" class="form-control" :class="{ 'is-invalid': erreurs.ville }" />
            <div class="invalid-feedback">{{ erreurs.ville }}</div>
          </div>
          <div class="col-5">
            <label for="cp" class="form-label">Code postal</label>
            <input id="cp" v-model="formulaire.code_postal" class="form-control" placeholder="K1A 0B1" :class="{ 'is-invalid': erreurs.code_postal }" />
            <div class="invalid-feedback">{{ erreurs.code_postal }}</div>
          </div>
        </div>
        <div class="d-flex gap-2">
          <button type="submit" class="btn btn-primary">Enregistrer</button>
          <button v-if="idEnModification" type="button" class="btn btn-outline-secondary" @click="reinitialiser">Annuler</button>
        </div>
      </form>
    </div>

    <div class="col-lg-8">
      <div class="table-responsive">
        <table class="table table-striped align-middle bg-white shadow-sm">
          <thead><tr><th>#</th><th>Nom</th><th>Adresse</th><th>Ville</th><th>Code postal</th><th class="text-end">Actions</th></tr></thead>
          <tbody>
            <tr v-for="l in lieuStore.liste" :key="l.id_lieu">
              <td>{{ l.id_lieu }}</td>
              <td>{{ l.nom }}</td>
              <td>{{ l.adresse }}</td>
              <td>{{ l.ville }}</td>
              <td>{{ l.code_postal }}</td>
              <td class="text-end text-nowrap">
                <button class="btn btn-outline-secondary btn-sm me-1" @click="modifier(l)"><font-awesome-icon icon="pen" /></button>
                <button class="btn btn-outline-danger btn-sm" @click="supprimer(l)"><font-awesome-icon icon="trash" /></button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <BarrePagination :page="lieuStore.page" :nb-pages="lieuStore.nbPages" @changer="lieuStore.charger" />
    </div>
  </div>
</template>
