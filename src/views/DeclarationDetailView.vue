<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '../stores/userStore'
import { useDeclarationStore } from '../stores/declaration'
import { useObjetStore } from '../stores/objet'
import { useLieuStore } from '../stores/lieu'
import { usePhotoStore } from '../stores/photo'
import { useReclamationStore } from '../stores/reclamation'
import { useUtilisateurStore } from '../stores/utilisateur'
import { useCategorieStore } from '../stores/categorie'
import { formaterDate, urlImage } from '../utils/format'
import { messageErreur } from '../utils/erreurs'
import BadgeStatut from '../components/BadgeStatut.vue'
import MessageAlerte from '../components/MessageAlerte.vue'

const route = useRoute()
const router = useRouter()
const auth = useUserStore()
const declarationStore = useDeclarationStore()
const objetStore = useObjetStore()
const lieuStore = useLieuStore()
const photoStore = usePhotoStore()
const reclamationStore = useReclamationStore()
const utilisateurStore = useUtilisateurStore()
const categorieStore = useCategorieStore()

const declaration = ref(null)
const objet = ref(null)
const lieu = ref(null)
const auteur = ref(null)
const reclamations = ref([])
const nouvelleReclamation = ref('')
const erreurReclamation = ref('')
const message = ref('')
const erreur = ref('')

const estAuteur = computed(() => declaration.value && Number(declaration.value.id_utilisateur) === auth.utilisateur?.id_utilisateur)
const peutGerer = computed(() => estAuteur.value || auth.estAdmin)
const photos = computed(() => (objet.value ? photoStore.photosDe(objet.value.id_objet) : []))
const maReclamation = computed(() => reclamations.value.find(r => Number(r.id_utilisateur) === auth.utilisateur?.id_utilisateur))
const categorie = computed(() => (objet.value ? categorieStore.trouver(objet.value.id_categorie) : null))

async function chargerPage() {
  try {
    declaration.value = await declarationStore.getById(route.params.id)
    const d = declaration.value
    const resultats = await Promise.all([
      objetStore.getById(d.id_objet),
      lieuStore.getById(d.id_lieu),
      utilisateurStore.getById(d.id_utilisateur).catch(() => null),
      reclamationStore.chargerTout(),
      photoStore.chargerTout(),
      categorieStore.chargerTout()
    ])
    objet.value = resultats[0]
    lieu.value = resultats[1]
    auteur.value = resultats[2]
    reclamations.value = resultats[3].filter(r => Number(r.id_declaration) === Number(d.id_declaration))
  } catch (error) {
    erreur.value = messageErreur(error)
  }
}

onMounted(chargerPage)

// ----- Reclamer l'objet (autre utilisateur que l'auteur) -----
async function reclamer() {
  erreurReclamation.value = ''
  if (nouvelleReclamation.value.trim().length < 10) {
    erreurReclamation.value = 'Expliquez en au moins 10 caractères pourquoi cet objet est le vôtre'
    return
  }
  try {
    await reclamationStore.ajouter({
      id_utilisateur: auth.utilisateur?.id_utilisateur,
      id_declaration: declaration.value.id_declaration,
      description: nouvelleReclamation.value.trim(),
      statut: 'en attente'
    })
    nouvelleReclamation.value = ''
    message.value = "Réclamation envoyée ! L'auteur de la déclaration va la traiter."
    await chargerPage()
  } catch (error) {
    erreurReclamation.value = messageErreur(error)
  }
}

// ----- Accepter / refuser une reclamation (auteur ou admin) -----
async function decider(reclamation, statut) {
  try {
    // le backend a besoin de tous les champs pour la modification
    await reclamationStore.modifier(reclamation.id_reclamation, {
      id_utilisateur: reclamation.id_utilisateur,
      id_declaration: reclamation.id_declaration,
      description: reclamation.description,
      statut
    })
    if (statut === 'acceptée') {
      await declarationStore.modifier(declaration.value.id_declaration, { statut: 'résolue' })
      await objetStore.modifier(objet.value.id_objet, { statut: 'rendu' })
    }
    message.value = 'Réclamation ' + statut
    await chargerPage()
  } catch (error) {
    erreur.value = messageErreur(error)
  }
}

// ----- Supprimer la declaration (et ses reclamations) -----
async function supprimer() {
  if (!confirm('Supprimer cette déclaration ?')) return
  try {
    for (const r of reclamations.value) {
      await reclamationStore.supprimer(r.id_reclamation)
    }
    await declarationStore.supprimer(declaration.value.id_declaration)
    router.push('/declarations')
  } catch (error) {
    erreur.value = messageErreur(error)
  }
}
</script>

<template>
  <MessageAlerte :message="erreur" />
  <MessageAlerte :message="message" type="success" />

  <div v-if="declaration && objet" class="row g-4">
    <!-- Photos -->
    <div class="col-lg-6">
      <div v-if="photos.length" id="carrousel" class="carousel slide shadow-sm rounded overflow-hidden" data-bs-ride="false">
        <div class="carousel-inner bg-dark">
          <div v-for="(p, i) in photos" :key="p.id_photo" class="carousel-item" :class="{ active: i === 0 }">
            <img :src="urlImage(p.chemin_fichier)" class="d-block w-100" style="height: 360px; object-fit: contain" :alt="objet.nom" />
          </div>
        </div>
        <template v-if="photos.length > 1">
          <button class="carousel-control-prev" type="button" data-bs-target="#carrousel" data-bs-slide="prev">
            <span class="carousel-control-prev-icon"></span><span class="visually-hidden">Précédente</span>
          </button>
          <button class="carousel-control-next" type="button" data-bs-target="#carrousel" data-bs-slide="next">
            <span class="carousel-control-next-icon"></span><span class="visually-hidden">Suivante</span>
          </button>
        </template>
      </div>
      <div v-else class="sans-photo rounded" style="height: 360px"><font-awesome-icon icon="image" /></div>
    </div>

    <!-- Informations -->
    <div class="col-lg-6">
      <div class="d-flex gap-2 mb-2">
        <BadgeStatut :valeur="declaration.type_declaration" />
        <BadgeStatut :valeur="declaration.statut" />
      </div>
      <h1 class="h3">{{ objet.nom }}</h1>
      <p class="text-muted">{{ objet.description }}</p>

      <ul class="list-group mb-3">
        <li class="list-group-item"><font-awesome-icon icon="tag" /> Catégorie : {{ categorie ? categorie.nom : '-' }}</li>
        <li class="list-group-item">
          <font-awesome-icon icon="location-dot" /> Lieu : {{ lieu.nom }}
          <span v-if="lieu.adresse" class="text-muted">— {{ lieu.adresse }}, {{ lieu.ville }} {{ lieu.code_postal }}</span>
        </li>
        <li class="list-group-item"><font-awesome-icon icon="calendar" /> Date : {{ formaterDate(declaration.date_declaration) }}</li>
        <li class="list-group-item"><font-awesome-icon icon="user" /> Publiée par : {{ auteur ? auteur.prenom + ' ' + auteur.nom : '-' }}</li>
      </ul>
      <p v-if="declaration.description"><strong>Circonstances :</strong> {{ declaration.description }}</p>

      <div class="d-flex flex-wrap gap-2">
        <RouterLink :to="'/objets/' + objet.id_objet" class="btn btn-outline-secondary btn-sm">
          <font-awesome-icon icon="images" /> Gérer les photos
        </RouterLink>
        <template v-if="peutGerer">
          <RouterLink :to="'/declarations/' + declaration.id_declaration + '/modifier'" class="btn btn-outline-primary btn-sm">
            <font-awesome-icon icon="pen" /> Modifier
          </RouterLink>
          <button class="btn btn-outline-danger btn-sm" @click="supprimer"><font-awesome-icon icon="trash" /> Supprimer</button>
        </template>
      </div>
    </div>

    <!-- Reclamations -->
    <div class="col-12">
      <!-- Auteur / admin : liste des reclamations recues -->
      <div v-if="peutGerer" class="card shadow-sm">
        <div class="card-header fw-semibold">Réclamations reçues ({{ reclamations.length }})</div>
        <ul class="list-group list-group-flush">
          <li v-if="reclamations.length === 0" class="list-group-item text-muted">Aucune réclamation pour le moment.</li>
          <li v-for="r in reclamations" :key="r.id_reclamation" class="list-group-item">
            <div class="d-flex flex-wrap justify-content-between gap-2">
              <div>
                <BadgeStatut :valeur="r.statut" />
                <span class="text-muted small ms-2">{{ formaterDate(r.date_reclamation) }} — utilisateur #{{ r.id_utilisateur }}</span>
                <p class="mb-0 mt-1">{{ r.description }}</p>
              </div>
              <div v-if="r.statut === 'en attente'" class="d-flex gap-2 align-items-start">
                <button class="btn btn-success btn-sm" @click="decider(r, 'acceptée')">Accepter</button>
                <button class="btn btn-outline-danger btn-sm" @click="decider(r, 'refusée')">Refuser</button>
              </div>
            </div>
          </li>
        </ul>
      </div>

      <!-- Autre utilisateur : faire une reclamation -->
      <div v-else class="card shadow-sm">
        <div class="card-header fw-semibold">C'est à vous ?</div>
        <div class="card-body">
          <p v-if="maReclamation">
            Vous avez déjà fait une réclamation : <BadgeStatut :valeur="maReclamation.statut" />
          </p>
          <p v-else-if="declaration.statut && declaration.statut !== 'ouverte'" class="text-muted mb-0">
            Cette déclaration n'est plus ouverte.
          </p>
          <form v-else @submit.prevent="reclamer" novalidate>
            <label for="reclamation" class="form-label">Expliquez pourquoi cet objet vous appartient</label>
            <textarea id="reclamation" v-model="nouvelleReclamation" class="form-control mb-2" rows="3"
              placeholder="ex: fond d'écran avec un chat, rayure au dos..." :class="{ 'is-invalid': erreurReclamation }"></textarea>
            <div class="invalid-feedback">{{ erreurReclamation }}</div>
            <button type="submit" class="btn btn-primary mt-2">Envoyer la réclamation</button>
          </form>
        </div>
      </div>
    </div>
  </div>
  <div v-else-if="!erreur" class="text-center py-5"><div class="spinner-border text-primary"></div></div>
</template>
