<script setup>
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '../stores/userStore'
import { useDeclarationStore } from '../stores/declaration'
import { useObjetStore } from '../stores/objet'
import { useLieuStore } from '../stores/lieu'
import { usePhotoStore } from '../stores/photo'
import { messageErreur } from '../utils/erreurs'
import CarteDeclaration from '../components/CarteDeclaration.vue'
import BarrePagination from '../components/BarrePagination.vue'
import MessageAlerte from '../components/MessageAlerte.vue'

const auth = useUserStore()
const declarationStore = useDeclarationStore()
const objetStore = useObjetStore()
const lieuStore = useLieuStore()
const photoStore = usePhotoStore()

// Onglet choisi : toutes, perdu, trouve, miennes
const onglet = ref('toutes')
const erreur = ref('')

onMounted(async () => {
  try {
    await Promise.all([
      declarationStore.charger(1),     // page 1 (pagination du backend)
      declarationStore.chargerTout(),  // tout (pour les filtres)
      objetStore.chargerTout(),
      lieuStore.chargerTout(),
      photoStore.chargerTout()
    ])
  } catch (error) {
    erreur.value = messageErreur(error)
  }
})

// "Toutes" utilise la pagination du backend, les autres onglets filtrent la liste complete
const declarationsAffichees = computed(() => {
  if (onglet.value === 'toutes') return declarationStore.liste
  if (onglet.value === 'miennes') {
    return declarationStore.tous.filter(d => Number(d.id_utilisateur) === auth.utilisateur?.id_utilisateur)
  }
  return declarationStore.tous.filter(d => d.type_declaration === onglet.value)
})
</script>

<template>
  <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
    <h1 class="h3 mb-0">Déclarations</h1>
    <RouterLink to="/declarations/nouvelle" class="btn btn-primary">
      <font-awesome-icon icon="circle-plus" /> Nouvelle déclaration
    </RouterLink>
  </div>

  <MessageAlerte :message="erreur" />

  <ul class="nav nav-pills mb-3 flex-wrap">
    <li class="nav-item"><button class="nav-link" :class="{ active: onglet === 'toutes' }" @click="onglet = 'toutes'">Toutes</button></li>
    <li class="nav-item"><button class="nav-link" :class="{ active: onglet === 'perdu' }" @click="onglet = 'perdu'">Perdus</button></li>
    <li class="nav-item"><button class="nav-link" :class="{ active: onglet === 'trouve' }" @click="onglet = 'trouve'">Trouvés</button></li>
    <li class="nav-item"><button class="nav-link" :class="{ active: onglet === 'miennes' }" @click="onglet = 'miennes'">Mes déclarations</button></li>
  </ul>

  <div v-if="declarationStore.chargement" class="text-center py-5"><div class="spinner-border text-primary"></div></div>
  <p v-else-if="declarationsAffichees.length === 0" class="text-muted">Aucune déclaration.</p>

  <div class="row g-3">
    <div v-for="d in declarationsAffichees" :key="d.id_declaration" class="col-sm-6 col-lg-4 col-xl-3">
      <CarteDeclaration
        :declaration="d"
        :objet="objetStore.trouver(d.id_objet)"
        :lieu="lieuStore.trouver(d.id_lieu)"
        :photo="photoStore.premierePhoto(d.id_objet)"
      />
    </div>
  </div>

  <BarrePagination v-if="onglet === 'toutes'" :page="declarationStore.page" :nb-pages="declarationStore.nbPages"
    @changer="declarationStore.charger" />
</template>
