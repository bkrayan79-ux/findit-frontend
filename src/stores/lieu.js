import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import useLieux from '../services/LieuServices'

// Store des lieux : la liste, la pagination et les actions CRUD
export const useLieuStore = defineStore('lieu', () => {
  const { getAllLieux, getLieuById, addLieu, updateLieu, deleteLieu } = useLieux()

  const liste = ref([])        // elements de la page courante
  const tous = ref([])         // tous les elements (pour les listes deroulantes et les recherches)
  const total = ref(0)
  const page = ref(1)
  const limite = ref(8)
  const chargement = ref(false)

  const nbPages = computed(() => Math.max(1, Math.ceil(total.value / limite.value)))

  // Charger une page
  async function charger(numeroPage = page.value) {
    chargement.value = true
    try {
      const reponse = await getAllLieux(numeroPage, limite.value)
      liste.value = reponse.lieux
      total.value = reponse.total
      page.value = numeroPage
    } finally {
      chargement.value = false
    }
  }

  // Charger jusqu'a 100 elements (maximum accepte par le backend)
  async function chargerTout() {
    const reponse = await getAllLieux(1, 100)
    tous.value = reponse.lieux
    return tous.value
  }

  // Trouver un element deja charge par son id
  function trouver(id) {
    return tous.value.find(element => Number(element.id_lieu) === Number(id))
  }

  async function getById(id) {
    const reponse = await getLieuById(id)
    return reponse
  }

  async function ajouter(donnees) {
    const reponse = await addLieu(donnees)
    return reponse
  }

  async function modifier(id, donnees) {
    const reponse = await updateLieu(id, donnees)
    return reponse
  }

  async function supprimer(id) {
    await deleteLieu(id)
    // si on supprime le dernier element d'une page, on revient a la page precedente
    if (liste.value.length === 1 && page.value > 1) {
      page.value--
    }
  }

  return { liste, tous, total, page, limite, chargement, nbPages, charger, chargerTout, trouver, getById, ajouter, modifier, supprimer }
})
