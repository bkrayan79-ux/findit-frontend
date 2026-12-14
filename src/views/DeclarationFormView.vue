<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '../stores/userStore'
import { useDeclarationStore } from '../stores/declaration'
import { useObjetStore } from '../stores/objet'
import { useCategorieStore } from '../stores/categorie'
import { useLieuStore } from '../stores/lieu'
import { usePhotoStore } from '../stores/photo'
import { estVide, imageValide } from '../utils/validations'
import { messageErreur } from '../utils/erreurs'
import { aujourdhui } from '../utils/format'
import MessageAlerte from '../components/MessageAlerte.vue'

const route = useRoute()
const router = useRouter()
const auth = useUserStore()
const declarationStore = useDeclarationStore()
const objetStore = useObjetStore()
const categorieStore = useCategorieStore()
const lieuStore = useLieuStore()
const photoStore = usePhotoStore()

// Meme page pour creer (/declarations/nouvelle) et modifier (/declarations/:id/modifier)
const modeModification = computed(() => route.name === 'modifier-declaration')

// Partie "objet" (seulement a la creation)
const choixObjet = ref('nouveau') // nouveau ou existant
const objet = reactive({ nom: '', id_categorie: '', description: '' })
const idObjetExistant = ref('')
const photos = ref([])   // fichiers choisis
const apercus = ref([])  // URL pour afficher les images avant l'envoi

// Partie "declaration"
const declaration = reactive({
  type_declaration: 'perdu',
  id_lieu: '',
  date_declaration: aujourdhui(),
  description: '',
  statut: 'ouverte'
})

const erreurs = reactive({})
const erreurServeur = ref('')
const envoi = ref(false)
const pret = ref(false) // le formulaire s'affiche quand les donnees sont chargees

onMounted(async () => {
  try {
    await Promise.all([categorieStore.chargerTout(), lieuStore.chargerTout(), objetStore.chargerTout()])

    if (modeModification.value) {
      const d = await declarationStore.getById(route.params.id)
      // seul l'auteur ou un admin peut modifier
      if (Number(d.id_utilisateur) !== auth.utilisateur?.id_utilisateur && !auth.estAdmin) {
        router.push('/declarations/' + d.id_declaration)
        return
      }
      declaration.type_declaration = d.type_declaration
      declaration.id_lieu = d.id_lieu
      declaration.date_declaration = d.date_declaration ? d.date_declaration.slice(0, 10) : aujourdhui()
      declaration.description = d.description || ''
      declaration.statut = d.statut || 'ouverte'
    }
  } catch (error) {
    erreurServeur.value = messageErreur(error)
  } finally {
    pret.value = true
  }
})

function choisirPhotos(evenement) {
  photos.value = Array.from(evenement.target.files)
  apercus.value = photos.value.map(fichier => URL.createObjectURL(fichier))
}

function validerFormulaire() {
  // reinitialiser les erreurs
  Object.keys(erreurs).forEach(cle => delete erreurs[cle])

  if (!modeModification.value) {
    if (choixObjet.value === 'nouveau') {
      if (estVide(objet.nom)) erreurs.nom = "Le nom de l'objet est obligatoire"
      else if (objet.nom.length > 150) erreurs.nom = 'Maximum 150 caractères'
      if (estVide(objet.id_categorie)) erreurs.id_categorie = 'Choisissez une catégorie'
      if (photos.value.length > 5) erreurs.photos = 'Maximum 5 photos'
      else if (photos.value.some(f => !imageValide(f))) erreurs.photos = 'Images seulement (jpg, png, gif, webp), 5 Mo maximum'
    } else if (estVide(idObjetExistant.value)) {
      erreurs.idObjetExistant = 'Choisissez un objet'
    }
  }

  if (estVide(declaration.id_lieu)) erreurs.id_lieu = 'Choisissez un lieu'
  if (estVide(declaration.date_declaration)) erreurs.date_declaration = 'La date est obligatoire'
  else if (declaration.date_declaration > aujourdhui()) erreurs.date_declaration = 'La date ne peut pas être dans le futur'
  if (declaration.description.length > 1000) erreurs.description = 'Maximum 1000 caractères'

  return Object.keys(erreurs).length === 0
}

async function enregistrer() {
  erreurServeur.value = ''
  if (!validerFormulaire()) return

  envoi.value = true
  try {
    if (modeModification.value) {
      await declarationStore.modifier(route.params.id, { ...declaration })
      router.push('/declarations/' + route.params.id)
      return
    }

    // 1) Creer l'objet (ou utiliser un objet existant)
    let idObjet = idObjetExistant.value
    if (choixObjet.value === 'nouveau') {
      const nouvelObjet = await objetStore.ajouter({
        nom: objet.nom,
        id_categorie: objet.id_categorie,
        description: objet.description,
        date_creation: new Date(),
        statut: declaration.type_declaration === 'perdu' ? 'perdu' : 'trouvé'
      })
      idObjet = nouvelObjet.id_objet

      // 2) Envoyer les photos une par une (le backend accepte une image par requete)
      for (const fichier of photos.value) {
        await photoStore.ajouter(idObjet, fichier)
      }
    }

    // 3) Creer la declaration
    const nouvelle = await declarationStore.ajouter({
      ...declaration,
      id_objet: idObjet,
      id_utilisateur: auth.utilisateur?.id_utilisateur
    })
    router.push('/declarations/' + nouvelle.id_declaration)
  } catch (error) {
    erreurServeur.value = messageErreur(error)
  } finally {
    envoi.value = false
  }
}
</script>

<template>
  <div class="mx-auto" style="max-width: 820px">
    <h1 class="h3 mb-3">{{ modeModification ? 'Modifier la déclaration' : 'Nouvelle déclaration' }}</h1>
    <MessageAlerte :message="erreurServeur" />

    <div v-if="!pret" class="text-center py-5"><div class="spinner-border text-primary"></div></div>
    <form v-else @submit.prevent="enregistrer" novalidate>
      <!-- 1. L'objet -->
      <div v-if="!modeModification" class="card shadow-sm mb-3">
        <div class="card-header fw-semibold">1. L'objet</div>
        <div class="card-body row g-3">
          <div class="col-12">
            <div class="form-check form-check-inline">
              <input id="nouveau" v-model="choixObjet" class="form-check-input" type="radio" value="nouveau" />
              <label for="nouveau" class="form-check-label">Nouvel objet</label>
            </div>
            <div class="form-check form-check-inline">
              <input id="existant" v-model="choixObjet" class="form-check-input" type="radio" value="existant" />
              <label for="existant" class="form-check-label">Objet déjà enregistré</label>
            </div>
          </div>

          <template v-if="choixObjet === 'nouveau'">
            <div class="col-md-7">
              <label for="nom" class="form-label">Nom de l'objet</label>
              <input id="nom" v-model="objet.nom" class="form-control" placeholder="ex: iPhone 13 noir"
                :class="{ 'is-invalid': erreurs.nom }" />
              <div class="invalid-feedback">{{ erreurs.nom }}</div>
            </div>
            <div class="col-md-5">
              <label for="categorie" class="form-label">Catégorie</label>
              <select id="categorie" v-model="objet.id_categorie" class="form-select" :class="{ 'is-invalid': erreurs.id_categorie }">
                <option value="" disabled>Choisir...</option>
                <option v-for="c in categorieStore.tous" :key="c.id_categorie" :value="c.id_categorie">{{ c.nom }}</option>
              </select>
              <div class="invalid-feedback">{{ erreurs.id_categorie }}</div>
            </div>
            <div class="col-12">
              <label for="descObjet" class="form-label">Description de l'objet</label>
              <textarea id="descObjet" v-model="objet.description" class="form-control" rows="2"
                placeholder="Couleur, marque, signes particuliers..."></textarea>
            </div>
            <div class="col-12">
              <label for="photos" class="form-label">Photos (5 maximum)</label>
              <input id="photos" type="file" class="form-control" accept="image/*" multiple
                :class="{ 'is-invalid': erreurs.photos }" @change="choisirPhotos" />
              <div class="invalid-feedback">{{ erreurs.photos }}</div>
              <div class="d-flex flex-wrap gap-2 mt-2">
                <img v-for="(url, i) in apercus" :key="i" :src="url" class="rounded border" width="90" height="90"
                  style="object-fit: cover" alt="Aperçu" />
              </div>
            </div>
          </template>

          <div v-else class="col-12">
            <label for="objetExistant" class="form-label">Objet</label>
            <select id="objetExistant" v-model="idObjetExistant" class="form-select" :class="{ 'is-invalid': erreurs.idObjetExistant }">
              <option value="" disabled>Choisir...</option>
              <option v-for="o in objetStore.tous" :key="o.id_objet" :value="o.id_objet">{{ o.nom }}</option>
            </select>
            <div class="invalid-feedback">{{ erreurs.idObjetExistant }}</div>
          </div>
        </div>
      </div>

      <!-- 2. La declaration -->
      <div class="card shadow-sm mb-3">
        <div class="card-header fw-semibold">{{ modeModification ? 'Déclaration' : '2. La déclaration' }}</div>
        <div class="card-body row g-3">
          <div class="col-md-4">
            <label for="type" class="form-label">Type</label>
            <select id="type" v-model="declaration.type_declaration" class="form-select">
              <option value="perdu">J'ai perdu cet objet</option>
              <option value="trouve">J'ai trouvé cet objet</option>
            </select>
          </div>
          <div class="col-md-4">
            <label for="lieu" class="form-label">Lieu</label>
            <select id="lieu" v-model="declaration.id_lieu" class="form-select" :class="{ 'is-invalid': erreurs.id_lieu }">
              <option value="" disabled>Choisir...</option>
              <option v-for="l in lieuStore.tous" :key="l.id_lieu" :value="l.id_lieu">{{ l.nom }}<template v-if="l.ville"> ({{ l.ville }})</template></option>
            </select>
            <div class="invalid-feedback">{{ erreurs.id_lieu }}</div>
          </div>
          <div class="col-md-4">
            <label for="date" class="form-label">Date</label>
            <input id="date" v-model="declaration.date_declaration" type="date" class="form-control" :max="aujourdhui()"
              :class="{ 'is-invalid': erreurs.date_declaration }" />
            <div class="invalid-feedback">{{ erreurs.date_declaration }}</div>
          </div>
          <div v-if="modeModification" class="col-md-4">
            <label for="statut" class="form-label">Statut</label>
            <select id="statut" v-model="declaration.statut" class="form-select">
              <option value="ouverte">Ouverte</option>
              <option value="résolue">Résolue</option>
              <option value="fermée">Fermée</option>
            </select>
          </div>
          <div class="col-12">
            <label for="description" class="form-label">Circonstances</label>
            <textarea id="description" v-model="declaration.description" class="form-control" rows="3"
              placeholder="Où et quand exactement ?" :class="{ 'is-invalid': erreurs.description }"></textarea>
            <div class="invalid-feedback">{{ erreurs.description }}</div>
          </div>
        </div>
      </div>

      <div class="d-flex gap-2">
        <button type="submit" class="btn btn-primary" :disabled="envoi">
          <span v-if="envoi" class="spinner-border spinner-border-sm"></span>
          {{ modeModification ? 'Enregistrer' : 'Publier la déclaration' }}
        </button>
        <button type="button" class="btn btn-outline-secondary" @click="router.back()">Annuler</button>
      </div>
    </form>
  </div>
</template>
