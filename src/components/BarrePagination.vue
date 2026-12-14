<script setup>
// Barre de pagination reutilisable
// Utilisation : <BarrePagination :page="store.page" :nb-pages="store.nbPages" @changer="store.charger" />
defineProps({
  page: { type: Number, required: true },
  nbPages: { type: Number, required: true }
})
const emit = defineEmits(['changer'])
</script>

<template>
  <nav v-if="nbPages > 1" aria-label="Pagination">
    <ul class="pagination justify-content-center flex-wrap mt-3">
      <li class="page-item" :class="{ disabled: page === 1 }">
        <button class="page-link" @click="emit('changer', page - 1)">&laquo; Précédent</button>
      </li>
      <li v-for="n in nbPages" :key="n" class="page-item" :class="{ active: n === page }">
        <button class="page-link" @click="emit('changer', n)">{{ n }}</button>
      </li>
      <li class="page-item" :class="{ disabled: page === nbPages }">
        <button class="page-link" @click="emit('changer', page + 1)">Suivant &raquo;</button>
      </li>
    </ul>
  </nav>
</template>
