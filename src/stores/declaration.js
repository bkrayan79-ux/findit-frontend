import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import useDeclarations from '../services/DeclarationServices'

// Store des declarations : la liste, la pagination et les actions CRUD
export const useDeclarationStore = defineStore('declaration', () => {
  const { getAllDeclarations, getDeclarationById, addDeclaration, updateDeclaration, deleteDeclaration } = useDeclarations()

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
      const reponse = await getAllDeclarations(numeroPage, limite.value)
      liste.value = reponse.declarations
      total.value = reponse.total
      page.value = numeroPage
    } finally {
      chargement.value = false
    }
  }

  // Charger jusqu'a 100 elements (maximum accepte par le backend)
  async function chargerTout() {
    const reponse = await getAllDeclarations(1, 100)
    tous.value = reponse.declarations
    return tous.value
  }

  // Trouver un element deja charge par son id
  function trouver(id) {
    return tous.value.find(element => Number(element.id_declaration) === Number(id))
  }

  async function getById(id) {
    const reponse = await getDeclarationById(id)
    return reponse
  }

  async function ajouter(donnees) {
    const reponse = await addDeclaration(donnees)
    return reponse
  }

  async function modifier(id, donnees) {
    const reponse = await updateDeclaration(id, donnees)
    return reponse
  }

  async function supprimer(id) {
    await deleteDeclaration(id)
    // si on supprime le dernier element d'une page, on revient a la page precedente
    if (liste.value.length === 1 && page.value > 1) {
      page.value--
    }
  }

  return { liste, tous, total, page, limite, chargement, nbPages, charger, chargerTout, trouver, getById, ajouter, modifier, supprimer }
})
