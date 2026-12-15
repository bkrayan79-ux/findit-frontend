<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRoleStore } from '../../stores/role'
import { estVide } from '../../utils/validations'
import { messageErreur } from '../../utils/erreurs'
import MessageAlerte from '../../components/MessageAlerte.vue'

const roleStore = useRoleStore()

const idEnModification = ref(null)
const formulaire = reactive({ titre: '', description: '' })
const erreurs = reactive({})
const message = ref('')
const erreur = ref('')

onMounted(async () => {
  try {
    await roleStore.charger()
  } catch (error) {
    erreur.value = messageErreur(error)
  }
})

function reinitialiser() {
  idEnModification.value = null
  formulaire.titre = ''
  formulaire.description = ''
  erreurs.titre = ''
}

function modifier(role) {
  idEnModification.value = role.id_role
  formulaire.titre = role.titre
  formulaire.description = role.description || ''
}

function validerFormulaire() {
  erreurs.titre = estVide(formulaire.titre) ? 'Le titre est obligatoire' : formulaire.titre.length > 50 ? 'Maximum 50 caractères' : ''
  erreurs.description = formulaire.description.length > 255 ? 'Maximum 255 caractères' : ''
  return !erreurs.titre && !erreurs.description
}

async function enregistrer() {
  message.value = ''
  erreur.value = ''
  if (!validerFormulaire()) return
  try {
    if (idEnModification.value) {
      await roleStore.modifier(idEnModification.value, { ...formulaire })
      message.value = 'Rôle modifié'
    } else {
      await roleStore.ajouter({ ...formulaire })
      message.value = 'Rôle ajouté'
    }
    reinitialiser()
    await roleStore.charger()
  } catch (error) {
    erreur.value = messageErreur(error)
  }
}

async function supprimer(role) {
  if (role.titre === 'Administrateur') {
    erreur.value = 'Le rôle Administrateur ne peut pas être supprimé'
    return
  }
  if (!confirm('Supprimer le rôle « ' + role.titre + ' » ?')) return
  try {
    await roleStore.supprimer(role.id_role)
    await roleStore.charger()
    message.value = 'Rôle supprimé'
  } catch (error) {
    erreur.value = messageErreur(error)
  }
}
</script>

<template>
  <h1 class="h3 mb-3"><font-awesome-icon icon="lock" /> Rôles</h1>
  <MessageAlerte :message="message" type="success" />
  <MessageAlerte :message="erreur" />

  <div class="row g-4">
    <div class="col-lg-4">
      <form class="card card-body shadow-sm" novalidate @submit.prevent="enregistrer">
        <h2 class="h5">{{ idEnModification ? 'Modifier' : 'Ajouter' }} un rôle</h2>
        <div class="mb-3">
          <label for="titre" class="form-label">Titre</label>
          <input id="titre" v-model="formulaire.titre" class="form-control" :class="{ 'is-invalid': erreurs.titre }" />
          <div class="invalid-feedback">{{ erreurs.titre }}</div>
        </div>
        <div class="mb-3">
          <label for="description" class="form-label">Description</label>
          <textarea id="description" v-model="formulaire.description" class="form-control" rows="2"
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
          <thead><tr><th>#</th><th>Titre</th><th>Description</th><th class="text-end">Actions</th></tr></thead>
          <tbody>
            <tr v-for="r in roleStore.liste" :key="r.id_role">
              <td>{{ r.id_role }}</td>
              <td>{{ r.titre }}</td>
              <td>{{ r.description }}</td>
              <td class="text-end text-nowrap">
                <button class="btn btn-outline-secondary btn-sm me-1" @click="modifier(r)"><font-awesome-icon icon="pen" /></button>
                <button class="btn btn-outline-danger btn-sm" @click="supprimer(r)"><font-awesome-icon icon="trash" /></button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
