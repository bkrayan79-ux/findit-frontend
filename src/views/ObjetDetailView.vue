<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from '../stores/userStore'
import { useObjetStore } from '../stores/objet'
import { useCategorieStore } from '../stores/categorie'
import { usePhotoStore } from '../stores/photo'
import { useDeclarationStore } from '../stores/declaration'
import { imageValide } from '../utils/validations'
import { messageErreur } from '../utils/erreurs'
import { formaterDate, urlImage } from '../utils/format'
import BadgeStatut from '../components/BadgeStatut.vue'
import MessageAlerte from '../components/MessageAlerte.vue'

const route = useRoute()
const auth = useUserStore()
const objetStore = useObjetStore()
const categorieStore = useCategorieStore()
const photoStore = usePhotoStore()
const declarationStore = useDeclarationStore()

const objet = ref(null)
const fichier = ref(null)
const champFichier = ref(null)
const message = ref('')
const erreur = ref('')
const erreurFichier = ref('')

const photos = computed(() => (objet.value ? photoStore.photosDe(objet.value.id_objet) : []))
const declarations = computed(() => declarationStore.tous.filter(d => objet.value && Number(d.id_objet) === Number(objet.value.id_objet)))
const categorie = computed(() => (objet.value ? categorieStore.trouver(objet.value.id_categorie) : null))

onMounted(async () => {
  try {
    const resultats = await Promise.all([
      objetStore.getById(route.params.id),
      photoStore.chargerTout(),
      categorieStore.chargerTout(),
      declarationStore.chargerTout()
    ])
    objet.value = resultats[0]
  } catch (error) {
    erreur.value = messageErreur(error)
  }
})

function verifierFichier(f) {
  if (!f) return 'Choisissez une image'
  if (!imageValide(f)) return 'Images seulement (jpg, png, gif, webp), 5 Mo maximum'
  return ''
}

// CREATE : ajouter une photo
async function ajouterPhoto() {
  message.value = ''
  erreurFichier.value = verifierFichier(fichier.value)
  if (erreurFichier.value) return
  try {
    await photoStore.ajouter(objet.value.id_objet, fichier.value)
    fichier.value = null
    champFichier.value.value = ''
    message.value = 'Photo ajoutée'
  } catch (error) {
    erreur.value = messageErreur(error)
  }
}

// UPDATE : remplacer une photo (admin)
async function remplacerPhoto(photo, evenement) {
  const nouveau = evenement.target.files[0]
  const probleme = verifierFichier(nouveau)
  if (probleme) {
    erreur.value = probleme
    return
  }
  try {
    await photoStore.remplacer(photo.id_photo, nouveau)
    message.value = 'Photo remplacée'
  } catch (error) {
    erreur.value = messageErreur(error)
  }
}

// DELETE : supprimer une photo (admin)
async function supprimerPhoto(photo) {
  if (!confirm('Supprimer cette photo ?')) return
  try {
    await photoStore.supprimer(photo.id_photo)
    message.value = 'Photo supprimée'
  } catch (error) {
    erreur.value = messageErreur(error)
  }
}
</script>

<template>
  <MessageAlerte :message="message" type="success" />
  <MessageAlerte :message="erreur" />

  <div v-if="objet">
    <RouterLink to="/objets" class="small"><font-awesome-icon icon="arrow-left" /> Retour aux objets</RouterLink>
    <div class="d-flex flex-wrap align-items-center gap-2 mt-2">
      <h1 class="h3 mb-0">{{ objet.nom }}</h1>
      <BadgeStatut :valeur="objet.statut" />
    </div>
    <p class="text-muted mt-2">{{ objet.description }}</p>
    <p class="small">
      <font-awesome-icon icon="tag" /> {{ categorie ? categorie.nom : '-' }} &nbsp;
      <font-awesome-icon icon="calendar" /> {{ formaterDate(objet.date_creation) }}
    </p>

    <!-- Declarations de cet objet -->
    <div v-if="declarations.length" class="mb-3">
      <span class="me-2">Déclarations :</span>
      <RouterLink v-for="d in declarations" :key="d.id_declaration" :to="'/declarations/' + d.id_declaration"
        class="btn btn-sm btn-outline-primary me-1 mb-1">#{{ d.id_declaration }} ({{ d.type_declaration }})</RouterLink>
    </div>

    <!-- Photos -->
    <h2 class="h5 mt-4">Photos ({{ photos.length }})</h2>
    <div class="row g-3 mb-3">
      <div v-for="p in photos" :key="p.id_photo" class="col-6 col-md-4 col-lg-3">
        <div class="card shadow-sm h-100">
          <img :src="urlImage(p.chemin_fichier)" class="card-img-top photo-objet" :alt="objet.nom" />
          <div class="card-body p-2">
            <p class="small text-muted mb-1">{{ formaterDate(p.date_ajout) }}</p>
            <div v-if="auth.estAdmin" class="d-flex gap-1">
              <label class="btn btn-outline-secondary btn-sm mb-0" title="Remplacer">
                <font-awesome-icon icon="rotate" />
                <input type="file" accept="image/*" hidden @change="remplacerPhoto(p, $event)" />
              </label>
              <button class="btn btn-outline-danger btn-sm" title="Supprimer" @click="supprimerPhoto(p)"><font-awesome-icon icon="trash" /></button>
            </div>
          </div>
        </div>
      </div>
      <p v-if="photos.length === 0" class="text-muted">Aucune photo pour cet objet.</p>
    </div>

    <!-- Ajouter une photo -->
    <form class="card card-body shadow-sm" style="max-width: 520px" @submit.prevent="ajouterPhoto" novalidate>
      <label for="photo" class="form-label fw-semibold">Ajouter une photo</label>
      <div class="input-group has-validation">
        <input id="photo" ref="champFichier" type="file" accept="image/*" class="form-control"
          :class="{ 'is-invalid': erreurFichier }" @change="fichier = $event.target.files[0]" />
        <button class="btn btn-primary" type="submit"><font-awesome-icon icon="upload" /> Envoyer</button>
        <div class="invalid-feedback">{{ erreurFichier }}</div>
      </div>
    </form>
  </div>
  <div v-else-if="!erreur" class="text-center py-5"><div class="spinner-border text-primary"></div></div>
</template>
