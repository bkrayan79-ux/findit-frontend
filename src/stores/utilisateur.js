import { defineStore } from 'pinia'
import { ref } from 'vue'
import useUtilisateurs from '../services/UtilisateurServices'

// Store des utilisateurs (le backend renvoie toute la liste d'un coup)
export const useUtilisateurStore = defineStore('utilisateur', () => {
  const { getAllUtilisateurs, getUtilisateurById, addUtilisateur, updateUtilisateur, deleteUtilisateur } = useUtilisateurs()

  const liste = ref([])
  const chargement = ref(false)

  async function charger() {
    chargement.value = true
    try {
      const reponse = await getAllUtilisateurs()
      liste.value = reponse
    } finally {
      chargement.value = false
    }
  }

  function trouver(id) {
    return liste.value.find(element => Number(element.id_utilisateur) === Number(id))
  }

  async function getById(id) {
    const reponse = await getUtilisateurById(id)
    return reponse
  }

  async function ajouter(donnees) {
    const reponse = await addUtilisateur(donnees)
    return reponse
  }

  async function modifier(id, donnees) {
    const reponse = await updateUtilisateur(id, donnees)
    return reponse
  }

  async function supprimer(id) {
    await deleteUtilisateur(id)
  }

  return { liste, chargement, charger, trouver, getById, ajouter, modifier, supprimer }
})
