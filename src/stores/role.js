import { defineStore } from 'pinia'
import { ref } from 'vue'
import useRoles from '../services/RoleServices'

// Store des roles (le backend renvoie toute la liste d'un coup)
export const useRoleStore = defineStore('role', () => {
  const { getAllRoles, getRoleById, addRole, updateRole, deleteRole } = useRoles()

  const liste = ref([])
  const chargement = ref(false)

  async function charger() {
    chargement.value = true
    try {
      const reponse = await getAllRoles()
      liste.value = reponse
    } finally {
      chargement.value = false
    }
  }

  function trouver(id) {
    return liste.value.find(element => Number(element.id_role) === Number(id))
  }

  async function getById(id) {
    const reponse = await getRoleById(id)
    return reponse
  }

  async function ajouter(donnees) {
    const reponse = await addRole(donnees)
    return reponse
  }

  async function modifier(id, donnees) {
    const reponse = await updateRole(id, donnees)
    return reponse
  }

  async function supprimer(id) {
    await deleteRole(id)
  }

  return { liste, chargement, charger, trouver, getById, ajouter, modifier, supprimer }
})
