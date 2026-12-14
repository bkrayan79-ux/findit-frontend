<script setup>
import BadgeStatut from './BadgeStatut.vue'
import { formaterDate, urlImage } from '../utils/format'

// Carte d'une declaration (accueil et liste des declarations)
defineProps({
  declaration: { type: Object, required: true },
  objet: { type: Object, default: null },
  lieu: { type: Object, default: null },
  photo: { type: Object, default: null }
})
</script>

<template>
  <div class="card h-100 shadow-sm carte-objet">
    <img v-if="photo" :src="urlImage(photo.chemin_fichier)" class="card-img-top" :alt="objet ? objet.nom : 'Photo'" />
    <div v-else class="sans-photo card-img-top"><font-awesome-icon icon="image" /></div>
    <div class="card-body d-flex flex-column">
      <div class="d-flex justify-content-between align-items-start mb-2">
        <BadgeStatut :valeur="declaration.type_declaration" />
        <BadgeStatut v-if="declaration.statut" :valeur="declaration.statut" />
      </div>
      <h5 class="card-title">{{ objet ? objet.nom : 'Objet #' + declaration.id_objet }}</h5>
      <p class="card-text text-muted small mb-1">
        <font-awesome-icon icon="location-dot" /> {{ lieu ? lieu.nom : 'Lieu #' + declaration.id_lieu }}<span v-if="lieu && lieu.ville">, {{ lieu.ville }}</span>
      </p>
      <p class="card-text text-muted small"><font-awesome-icon icon="calendar" /> {{ formaterDate(declaration.date_declaration) }}</p>
      <RouterLink :to="'/declarations/' + declaration.id_declaration" class="btn btn-outline-primary btn-sm mt-auto">
        Voir les détails
      </RouterLink>
    </div>
  </div>
</template>
