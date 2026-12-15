import axios from 'axios'
import { useUserStore } from '../stores/userStore'

// Adresse du backend (pour afficher les images : http://localhost:3001/uploads/...)
export const BACKEND = import.meta.env.VITE_APP_API_URL.replace('/api', '')

// Instance axios commune a tous les services
const http = axios.create({
  baseURL: import.meta.env.VITE_APP_API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Avant chaque requete : on ajoute le token JWT du store
http.interceptors.request.use(config => {
  const userStore = useUserStore()
  if (userStore.token) {
    config.headers.Authorization = 'Bearer ' + userStore.token
  }
  // Pour l'envoi d'une image (Multer), axios doit choisir lui-meme le Content-Type
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type']
  }
  return config
})

// Apres chaque reponse : si le token est expire (401), on deconnecte l'utilisateur
http.interceptors.response.use(
  reponse => reponse,
  error => {
    const estConnexion = error.config && error.config.url.includes('/utilisateurs/login')
    if (error.response && error.response.status === 401 && !estConnexion) {
      const userStore = useUserStore()
      userStore.deconnexion()
      window.location.href = '/connexion?expire=1'
    }
    return Promise.reject(error)
  }
)

export default http
