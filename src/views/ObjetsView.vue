<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useUserStore } from '../stores/userStore'
import { useObjetStore } from '../stores/objet'
import { useCategorieStore } from '../stores/categorie'
import { usePhotoStore } from '../stores/photo'
import { useDeclarationStore } from '../stores/declaration'
import { estVide } from '../utils/validations'
import { messageErreur } from '../utils/erreurs'
import { formaterDate, urlImage } from '../utils/format'
import BadgeStatut from '../components/BadgeStatut.vue'
import BarrePagination from '../components/BarrePagination.vue'
import MessageAlerte from '../components/MessageAlerte.vue'

const auth = useUserStore()
const objetStore = useObjetStore()
const categorieStore = useCategorieStore()
const photoStore = usePhotoStore()
const declarationStore = useDeclarationStore()

const afficherFormulaire = ref(false)
const idEnModification = ref(null) // null = ajout
const formulaire = reactive({ nom: '', id_categorie: '', description: '', statut: 'perdu' })
const erreurs = reactive({})
const message = ref('')
const erreur = ref('')

onMounted(async () => {
  try {
    await Promise.all([objetStore.charger(1), categorieStore.chargerTout(), photoStore.chargerTout(), declarationStore.chargerTout()])
  } catch (error) {
    erreur.value = messageErreur(error)
  }
})

function nomCategorie(id) {
  const c = categorieStore.trouver(id)
  return c ? c.nom : '-'
}

function ouvrirAjout() {
  idEnModification.value = null
  Object.assign(formulaire, { nom: '', id_categorie: '', description: '', statut: 'perdu' })
  afficherFormulaire.value = true
}

function ouvrirModification(objet) {
  idEnModification.value = objet.id_objet
  Object.assign(formulaire, { nom: objet.nom, id_categorie: objet.id_categorie, description: objet.description || '', statut: objet.statut || 'perdu' })
  afficherFormulaire.value = true
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function validerFormulaire() {
  erreurs.nom = estVide(formulaire.nom) ? 'Le nom est obligatoire' : formulaire.nom.length > 150 ? 'Maximum 150 caractères' : ''
  erreurs.id_categorie = estVide(formulaire.id_categorie) ? 'Choisissez une catégorie' : ''
  return !erreurs.nom && !erreurs.id_categorie
}

async function enregistrer() {
  message.value = ''
  erreur.value = ''
  if (!validerFormulaire()) return
  try {
    if (idEnModification.value) {
      await objetStore.modifier(idEnModification.value, { ...formulaire })
      message.value = 'Objet modifié'
    } else {
      await objetStore.ajouter({ ...formulaire, date_creation: new Date() })
      message.value = 'Objet ajouté'
    }
    afficherFormulaire.value = false
    await objetStore.charger()
  } catch (error) {
    erreur.value = messageErreur(error)
  }
}

async function supprimer(objet) {
  // on ne supprime pas un objet qui a encore des declarations
  if (declarationStore.tous.some(d => Number(d.id_objet) === Number(objet.id_objet))) {
    erreur.value = 'Impossible : cet objet a des déclarations. Supprimez-les d\'abord.'
    return
  }
  if (!confirm('Supprimer « ' + objet.nom + ' » et ses photos ?')) return
  try {
    for (const photo of photoStore.photosDe(objet.id_objet)) {
      await photoStore.supprimer(photo.id_photo)
    }
    await objetStore.supprimer(objet.id_objet)
    await objetStore.charger()
    message.value = 'Objet supprimé'
  } catch (error) {
    erreur.value = messageErreur(error)
  }
}
</script>

<template>
  <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
    <h1 class="h3 mb-0">Objets <span class="text-muted fs-6">({{ objetStore.total }})</span></h1>
    <button class="btn btn-primary" @click="ouvrirAjout"><font-awesome-icon icon="circle-plus" /> Ajouter un objet</button>
  </div>

  <MessageAlerte :message="message" type="success" />
  <MessageAlerte :message="erreur" />

  <!-- Formulaire ajout / modification -->
  <div v-if="afficherFormulaire" class="card shadow-sm mb-4">
    <div class="card-body">
      <h2 class="h5">{{ idEnModification ? "Modifier l'objet" : 'Ajouter un objet' }}</h2>
      <form @submit.prevent="enregistrer" novalidate class="row g-3">
        <div class="col-md-5">
          <label for="nom" class="form-label">Nom</label>
          <input id="nom" v-model="formulaire.nom" class="form-control" :class="{ 'is-invalid': erreurs.nom }" />
          <div class="invalid-feedback">{{ erreurs.nom }}</div>
        </div>
        <div class="col-md-4">
          <label for="categorie" class="form-label">Catégorie</label>
          <select id="categorie" v-model="formulaire.id_categorie" class="form-select" :class="{ 'is-invalid': erreurs.id_categorie }">
            <option value="" disabled>Choisir...</option>
            <option v-for="c in categorieStore.tous" :key="c.id_categorie" :value="c.id_categorie">{{ c.nom }}</option>
          </select>
          <div class="invalid-feedback">{{ erreurs.id_categorie }}</div>
        </div>
        <div class="col-md-3">
          <label for="statut" class="form-label">Statut</label>
          <select id="statut" v-model="formulaire.statut" class="form-select">
            <option value="perdu">Perdu</option>
            <option value="trouvé">Trouvé</option>
            <option value="rendu">Rendu</option>
          </select>
        </div>
        <div class="col-12">
          <label for="description" class="form-label">Description</label>
          <textarea id="description" v-model="formulaire.description" class="form-control" rows="2"></textarea>
        </div>
        <div class="col-12 d-flex gap-2">
          <button type="submit" class="btn btn-primary">Enregistrer</button>
          <button type="button" class="btn btn-outline-secondary" @click="afficherFormulaire = false">Annuler</button>
        </div>
      </form>
    </div>
  </div>

  <div v-if="objetStore.chargement" class="text-center py-5"><div class="spinner-border text-primary"></div></div>
  <p v-else-if="objetStore.liste.length === 0" class="text-muted">Aucun objet.</p>

  <div class="row g-3">
    <div v-for="o in objetStore.liste" :key="o.id_objet" class="col-sm-6 col-lg-4 col-xl-3">
      <div class="card h-100 shadow-sm carte-objet">
        <img v-if="photoStore.premierePhoto(o.id_objet)" :src="urlImage(photoStore.premierePhoto(o.id_objet).chemin_fichier)"
          class="card-img-top" :alt="o.nom" />
        <div v-else class="sans-photo card-img-top"><font-awesome-icon icon="image" /></div>
        <div class="card-body d-flex flex-column">
          <div class="mb-2"><BadgeStatut :valeur="o.statut" /></div>
          <h5 class="card-title">{{ o.nom }}</h5>
          <p class="small text-muted mb-1"><font-awesome-icon icon="tag" /> {{ nomCategorie(o.id_categorie) }}</p>
          <p class="small text-muted"><font-awesome-icon icon="calendar" /> {{ formaterDate(o.date_creation) }}</p>
          <div class="mt-auto d-flex flex-wrap gap-1">
            <RouterLink :to="'/objets/' + o.id_objet" class="btn btn-outline-primary btn-sm">Détails</RouterLink>
            <template v-if="auth.estAdmin">
              <button class="btn btn-outline-secondary btn-sm" @click="ouvrirModification(o)" title="Modifier"><font-awesome-icon icon="pen" /></button>
              <button class="btn btn-outline-danger btn-sm" @click="supprimer(o)" title="Supprimer"><font-awesome-icon icon="trash" /></button>
            </template>
          </div>
        </div>
      </div>
    </div>
  </div>

  <BarrePagination :page="objetStore.page" :nb-pages="objetStore.nbPages" @changer="objetStore.charger" />
</template>
