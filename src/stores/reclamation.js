import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import useReclamations from '../services/ReclamationServices'

// Store des reclamations : la liste, la pagination et les actions CRUD
export const useReclamationStore = defineStore('reclamation', () => {
  const { getAllReclamations, getReclamationById, addReclamation, updateReclamation, deleteReclamation } = useReclamations()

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
      const reponse = await getAllReclamations(numeroPage, limite.value)
      liste.value = reponse.reclamations
      total.value = reponse.total
      page.value = numeroPage
    } finally {
      chargement.value = false
    }
  }

  // Charger jusqu'a 100 elements (maximum accepte par le backend)
  async function chargerTout() {
    const reponse = await getAllReclamations(1, 100)
    tous.value = reponse.reclamations
    return tous.value
  }

  // Trouver un element deja charge par son id
  function trouver(id) {
    return tous.value.find(element => Number(element.id_reclamation) === Number(id))
  }

  async function getById(id) {
    const reponse = await getReclamationById(id)
    return reponse
  }

  async function ajouter(donnees) {
    const reponse = await addReclamation(donnees)
    return reponse
  }

  async function modifier(id, donnees) {
    const reponse = await updateReclamation(id, donnees)
    return reponse
  }

  async function supprimer(id) {
    await deleteReclamation(id)
    // si on supprime le dernier element d'une page, on revient a la page precedente
    if (liste.value.length === 1 && page.value > 1) {
      page.value--
    }
  }

  return { liste, tous, total, page, limite, chargement, nbPages, charger, chargerTout, trouver, getById, ajouter, modifier, supprimer }
})
