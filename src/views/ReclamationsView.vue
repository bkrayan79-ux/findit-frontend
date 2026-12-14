<script setup>
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '../stores/userStore'
import { useReclamationStore } from '../stores/reclamation'
import { formaterDate } from '../utils/format'
import { messageErreur } from '../utils/erreurs'
import BadgeStatut from '../components/BadgeStatut.vue'
import BarrePagination from '../components/BarrePagination.vue'
import MessageAlerte from '../components/MessageAlerte.vue'

const auth = useUserStore()
const reclamationStore = useReclamationStore()

const enModification = ref(null) // id de la reclamation modifiee
const texte = ref('')
const erreurTexte = ref('')
const message = ref('')
const erreur = ref('')

const mesReclamations = computed(() =>
  reclamationStore.tous.filter(r => Number(r.id_utilisateur) === auth.utilisateur?.id_utilisateur)
)

async function charger() {
  try {
    await reclamationStore.chargerTout()
    if (auth.estAdmin) await reclamationStore.charger()
  } catch (error) {
    erreur.value = messageErreur(error)
  }
}

onMounted(charger)

function commencerModification(r) {
  enModification.value = r.id_reclamation
  texte.value = r.description || ''
  erreurTexte.value = ''
}

// le backend a besoin de tous les champs pour modifier
async function enregistrer(r, changements) {
  try {
    await reclamationStore.modifier(r.id_reclamation, {
      id_utilisateur: r.id_utilisateur,
      id_declaration: r.id_declaration,
      description: r.description,
      statut: r.statut,
      ...changements
    })
    message.value = 'Réclamation modifiée'
    enModification.value = null
    await charger()
  } catch (error) {
    erreur.value = messageErreur(error)
  }
}

function enregistrerTexte(r) {
  if (texte.value.trim().length < 10) {
    erreurTexte.value = 'Au moins 10 caractères'
    return
  }
  enregistrer(r, { description: texte.value.trim() })
}

async function supprimer(r) {
  if (!confirm('Supprimer cette réclamation ?')) return
  try {
    await reclamationStore.supprimer(r.id_reclamation)
    message.value = 'Réclamation supprimée'
    await charger()
  } catch (error) {
    erreur.value = messageErreur(error)
  }
}
</script>

<template>
  <h1 class="h3 mb-3">Réclamations</h1>
  <MessageAlerte :message="message" type="success" />
  <MessageAlerte :message="erreur" />

  <!-- Mes reclamations -->
  <h2 class="h5">Mes réclamations</h2>
  <p v-if="mesReclamations.length === 0" class="text-muted">
    Vous n'avez fait aucune réclamation. Ouvrez une <RouterLink to="/declarations">déclaration</RouterLink> pour réclamer un objet.
  </p>
  <div class="list-group mb-4">
    <div v-for="r in mesReclamations" :key="r.id_reclamation" class="list-group-item">
      <div class="d-flex flex-wrap justify-content-between gap-2">
        <div class="flex-grow-1">
          <BadgeStatut :valeur="r.statut" />
          <span class="small text-muted ms-2">{{ formaterDate(r.date_reclamation) }}</span>
          <RouterLink :to="'/declarations/' + r.id_declaration" class="small ms-2">Déclaration #{{ r.id_declaration }}</RouterLink>

          <form v-if="enModification === r.id_reclamation" class="mt-2" novalidate @submit.prevent="enregistrerTexte(r)">
            <textarea v-model="texte" class="form-control" rows="2" :class="{ 'is-invalid': erreurTexte }"></textarea>
            <div class="invalid-feedback">{{ erreurTexte }}</div>
            <div class="mt-2 d-flex gap-2">
              <button class="btn btn-primary btn-sm" type="submit">Enregistrer</button>
              <button class="btn btn-outline-secondary btn-sm" type="button" @click="enModification = null">Annuler</button>
            </div>
          </form>
          <p v-else class="mb-0 mt-1">{{ r.description }}</p>
        </div>
        <div v-if="r.statut === 'en attente' && enModification !== r.id_reclamation" class="d-flex gap-1 align-items-start">
          <button class="btn btn-outline-secondary btn-sm" @click="commencerModification(r)"><font-awesome-icon icon="pen" /></button>
          <button class="btn btn-outline-danger btn-sm" @click="supprimer(r)"><font-awesome-icon icon="trash" /></button>
        </div>
      </div>
    </div>
  </div>

  <!-- Toutes les reclamations (admin) -->
  <template v-if="auth.estAdmin">
    <h2 class="h5">Toutes les réclamations <span class="badge text-bg-dark">Admin</span></h2>
    <div class="table-responsive">
      <table class="table table-striped align-middle bg-white shadow-sm">
        <thead>
          <tr><th>#</th><th>Date</th><th>Utilisateur</th><th>Déclaration</th><th>Description</th><th>Statut</th><th></th></tr>
        </thead>
        <tbody>
          <tr v-for="r in reclamationStore.liste" :key="r.id_reclamation">
            <td>{{ r.id_reclamation }}</td>
            <td class="text-nowrap">{{ formaterDate(r.date_reclamation) }}</td>
            <td>#{{ r.id_utilisateur }}</td>
            <td><RouterLink :to="'/declarations/' + r.id_declaration">#{{ r.id_declaration }}</RouterLink></td>
            <td>{{ r.description }}</td>
            <td style="min-width: 140px">
              <select class="form-select form-select-sm" :value="r.statut" @change="enregistrer(r, { statut: $event.target.value })">
                <option value="en attente">en attente</option>
                <option value="acceptée">acceptée</option>
                <option value="refusée">refusée</option>
              </select>
            </td>
            <td><button class="btn btn-outline-danger btn-sm" @click="supprimer(r)"><font-awesome-icon icon="trash" /></button></td>
          </tr>
        </tbody>
      </table>
    </div>
    <BarrePagination :page="reclamationStore.page" :nb-pages="reclamationStore.nbPages" @changer="reclamationStore.charger" />
  </template>
</template>
