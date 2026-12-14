<script setup>
import NavBar from './components/NavBar.vue'
import PiedDePage from './components/PiedDePage.vue'
</script>

<template>
  <NavBar />
  <main class="container py-4">
    <RouterView />
  </main>
  <PiedDePage />
</template>
