import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import useUsers from '../services/UserServices'

// Store de l'authentification : token JWT + utilisateur connecte
// persist: true -> pinia-plugin-persistedstate garde le store apres un rafraichissement
export const useUserStore = defineStore('user', () => {
  const { login, register } = useUsers()

  const token = ref('')
  const utilisateur = ref(null)

  const estConnecte = computed(() => token.value !== '')
  const estAdmin = computed(() =>
    utilisateur.value !== null && (utilisateur.value.roles || []).includes('Administrateur')
  )
  const nomComplet = computed(() =>
    utilisateur.value ? utilisateur.value.prenom + ' ' + utilisateur.value.nom : ''
  )

  async function connexion(email, password) {
    const reponse = await login(email, password)
    token.value = reponse.token
    utilisateur.value = reponse.utilisateur
  }

  async function inscription(donnees) {
    await register(donnees)
    // on connecte directement l'utilisateur apres son inscription
    await connexion(donnees.email, donnees.password)
  }

  // Apres une modification du profil
  function mettreAJour(donnees) {
    utilisateur.value = { ...utilisateur.value, ...donnees }
  }

  function deconnexion() {
    token.value = ''
    utilisateur.value = null
  }

  return { token, utilisateur, estConnecte, estAdmin, nomComplet, connexion, inscription, mettreAJour, deconnexion }
}, {
  persist: true
})
