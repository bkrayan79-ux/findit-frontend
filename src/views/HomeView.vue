<script setup>
import { ref, onMounted } from 'vue'
import { useUserStore } from '../stores/userStore'
import { useDeclarationStore } from '../stores/declaration'
import { useObjetStore } from '../stores/objet'
import { useLieuStore } from '../stores/lieu'
import { usePhotoStore } from '../stores/photo'
import CarteDeclaration from '../components/CarteDeclaration.vue'

const auth = useUserStore()
const declarationStore = useDeclarationStore()
const objetStore = useObjetStore()
const lieuStore = useLieuStore()
const photoStore = usePhotoStore()

const dernieres = ref([])
const stats = ref({ perdus: 0, trouves: 0, objets: 0 })

onMounted(async () => {
  // Le backend demande un token pour toutes les routes : on ne charge les donnees que si on est connecte
  if (!auth.estConnecte) return

  const [declarations, objets] = await Promise.all([
    declarationStore.chargerTout(),
    objetStore.chargerTout(),
    lieuStore.chargerTout(),
    photoStore.chargerTout()
  ])

  stats.value.perdus = declarations.filter(d => d.type_declaration === 'perdu').length
  stats.value.trouves = declarations.filter(d => d.type_declaration === 'trouve').length
  stats.value.objets = objets.length

  // Les 6 declarations les plus recentes
  dernieres.value = [...declarations].sort((a, b) => b.id_declaration - a.id_declaration).slice(0, 6)
})
</script>

<template>
  <!-- Banniere -->
  <section class="hero p-4 p-md-5 mb-4 shadow">
    <div class="row align-items-center">
      <div class="col-lg-8">
        <h1 class="display-5 fw-bold">Vous avez perdu ou trouvé un objet ?</h1>
        <p class="lead">
          FindIt met en relation les personnes qui ont perdu un objet et celles qui l'ont trouvé.
          Publiez une déclaration, ajoutez des photos et récupérez vos affaires.
        </p>
        <div class="d-flex flex-wrap gap-2">
          <template v-if="auth.estConnecte">
            <RouterLink to="/declarations/nouvelle" class="btn btn-light btn-lg">
              <font-awesome-icon icon="circle-plus" /> Déclarer un objet
            </RouterLink>
            <RouterLink to="/declarations" class="btn btn-outline-light btn-lg">Voir les déclarations</RouterLink>
          </template>
          <template v-else>
            <RouterLink to="/inscription" class="btn btn-light btn-lg">Créer un compte</RouterLink>
            <RouterLink to="/connexion" class="btn btn-outline-light btn-lg">Se connecter</RouterLink>
          </template>
        </div>
      </div>
      <div class="col-lg-4 d-none d-lg-block text-center">
        <font-awesome-icon icon="magnifying-glass" style="font-size: 9rem" />
      </div>
    </div>
  </section>

  <!-- Comment ca marche -->
  <section class="row g-3 mb-4 text-center">
    <div class="col-md-4">
      <div class="card h-100 border-0 shadow-sm p-3">
        <font-awesome-icon icon="bullhorn" class="fs-1 text-primary" />
        <h5 class="mt-2">1. Déclarez</h5>
        <p class="text-muted mb-0">Indiquez l'objet perdu ou trouvé, le lieu et ajoutez des photos.</p>
      </div>
    </div>
    <div class="col-md-4">
      <div class="card h-100 border-0 shadow-sm p-3">
        <font-awesome-icon icon="magnifying-glass" class="fs-1 text-primary" />
        <h5 class="mt-2">2. Cherchez</h5>
        <p class="text-muted mb-0">Parcourez les déclarations par catégorie, lieu et statut.</p>
      </div>
    </div>
    <div class="col-md-4">
      <div class="card h-100 border-0 shadow-sm p-3">
        <font-awesome-icon icon="thumbs-up" class="fs-1 text-primary" />
        <h5 class="mt-2">3. Réclamez</h5>
        <p class="text-muted mb-0">Faites une réclamation : l'auteur de la déclaration l'accepte ou la refuse.</p>
      </div>
    </div>
  </section>

  <template v-if="auth.estConnecte">
    <!-- Statistiques -->
    <section class="row g-3 mb-4 text-center">
      <div class="col-4">
        <div class="card border-0 shadow-sm py-3">
          <div class="fs-2 fw-bold text-danger">{{ stats.perdus }}</div>
          <div class="text-muted small">objets perdus</div>
        </div>
      </div>
      <div class="col-4">
        <div class="card border-0 shadow-sm py-3">
          <div class="fs-2 fw-bold text-success">{{ stats.trouves }}</div>
          <div class="text-muted small">objets trouvés</div>
        </div>
      </div>
      <div class="col-4">
        <div class="card border-0 shadow-sm py-3">
          <div class="fs-2 fw-bold text-primary">{{ stats.objets }}</div>
          <div class="text-muted small">objets enregistrés</div>
        </div>
      </div>
    </section>

    <!-- Dernieres declarations -->
    <section>
      <h2 class="h4 mb-3">Dernières déclarations</h2>
      <p v-if="dernieres.length === 0" class="text-muted">Aucune déclaration pour le moment.</p>
      <div class="row g-3">
        <div v-for="d in dernieres" :key="d.id_declaration" class="col-sm-6 col-lg-4">
          <CarteDeclaration
            :declaration="d"
            :objet="objetStore.trouver(d.id_objet)"
            :lieu="lieuStore.trouver(d.id_lieu)"
            :photo="photoStore.premierePhoto(d.id_objet)"
          />
        </div>
      </div>
    </section>
  </template>
</template>
