<script setup>
// Affiche un message de succes ou d'erreur (rien si le message est vide)
defineProps({
  message: { type: String, default: '' },
  type: { type: String, default: 'danger' } // danger, success, warning, info
})
</script>

<template>
  <div v-if="message" class="alert" :class="'alert-' + type" role="alert">{{ message }}</div>
</template>
