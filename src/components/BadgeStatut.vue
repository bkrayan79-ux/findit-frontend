<script setup>
import { computed } from 'vue'

// Badge de couleur selon le statut ou le type
const props = defineProps({ valeur: { type: String, default: '' } })

const couleurs = {
  perdu: 'danger',
  trouve: 'success',
  trouvé: 'success',
  rendu: 'secondary',
  ouverte: 'primary',
  résolue: 'success',
  fermée: 'secondary',
  'en attente': 'warning',
  acceptée: 'success',
  refusée: 'danger'
}

const textes = { perdu: 'Perdu', trouve: 'Trouvé' }

const couleur = computed(() => couleurs[props.valeur] || 'light')
const texte = computed(() => textes[props.valeur] || props.valeur || '-')
</script>

<template>
  <span class="badge" :class="['text-bg-' + couleur]">{{ texte }}</span>
</template>
