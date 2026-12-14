<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useCategorieStore } from '../../stores/categorie'
import { estVide } from '../../utils/validations'
import { messageErreur } from '../../utils/erreurs'
import BarrePagination from '../../components/BarrePagination.vue'
import MessageAlerte from '../../components/MessageAlerte.vue'

const categorieStore = useCategorieStore()

const idEnModification = ref(null) // null = ajout
const formulaire = reactive({ nom: '', description: '' })
const erreurs = reactive({})
const message = ref('')
const erreur = ref('')

onMounted(async () => {
  try {
    await categorieStore.charger(1)
  } catch (error) {
    erreur.value = messageErreur(error)
  }
})

function reinitialiser() {
  idEnModification.value = null
  formulaire.nom = ''
  formulaire.description = ''
  erreurs.nom = ''
  erreurs.description = ''
}

function modifier(categorie) {
  idEnModification.value = categorie.id_categorie
  formulaire.nom = categorie.nom
  formulaire.description = categorie.description || ''
}

function validerFormulaire() {
  erreurs.nom = estVide(formulaire.nom) ? 'Le nom est obligatoire' : formulaire.nom.length > 100 ? 'Maximum 100 caractères' : ''
  erreurs.description = formulaire.description.length > 255 ? 'Maximum 255 caractères' : ''
  return !erreurs.nom && !erreurs.description
}

async function enregistrer() {
  message.value = ''
  erreur.value = ''
  if (!validerFormulaire()) return
  try {
    if (idEnModification.value) {
      await categorieStore.modifier(idEnModification.value, { ...formulaire })
      message.value = 'Catégorie modifiée'
    } else {
      await categorieStore.ajouter({ ...formulaire })
      message.value = 'Catégorie ajoutée'
    }
    reinitialiser()
    await categorieStore.charger()
  } catch (error) {
    erreur.value = messageErreur(error)
  }
}

async function supprimer(categorie) {
  if (!confirm('Supprimer la catégorie « ' + categorie.nom + ' » ?')) return
  try {
    await categorieStore.supprimer(categorie.id_categorie)
    await categorieStore.charger()
    message.value = 'Catégorie supprimée'
  } catch (error) {
    erreur.value = messageErreur(error)
  }
}
</script>

<template>
  <h1 class="h3 mb-3"><font-awesome-icon icon="tags" /> Catégories</h1>
  <MessageAlerte :message="message" type="success" />
  <MessageAlerte :message="erreur" />

  <div class="row g-4">
    <div class="col-lg-4">
      <form class="card card-body shadow-sm" novalidate @submit.prevent="enregistrer">
        <h2 class="h5">{{ idEnModification ? 'Modifier' : 'Ajouter' }} une catégorie</h2>
        <div class="mb-3">
          <label for="nom" class="form-label">Nom</label>
          <input id="nom" v-model="formulaire.nom" class="form-control" :class="{ 'is-invalid': erreurs.nom }" />
          <div class="invalid-feedback">{{ erreurs.nom }}</div>
        </div>
        <div class="mb-3">
          <label for="description" class="form-label">Description</label>
          <textarea id="description" v-model="formulaire.description" class="form-control" rows="3"
            :class="{ 'is-invalid': erreurs.description }"></textarea>
          <div class="invalid-feedback">{{ erreurs.description }}</div>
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
          <thead><tr><th>#</th><th>Nom</th><th>Description</th><th class="text-end">Actions</th></tr></thead>
          <tbody>
            <tr v-for="c in categorieStore.liste" :key="c.id_categorie">
              <td>{{ c.id_categorie }}</td>
              <td>{{ c.nom }}</td>
              <td>{{ c.description }}</td>
              <td class="text-end text-nowrap">
                <button class="btn btn-outline-secondary btn-sm me-1" @click="modifier(c)"><font-awesome-icon icon="pen" /></button>
                <button class="btn btn-outline-danger btn-sm" @click="supprimer(c)"><font-awesome-icon icon="trash" /></button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <BarrePagination :page="categorieStore.page" :nb-pages="categorieStore.nbPages" @changer="categorieStore.charger" />
    </div>
  </div>
</template>
