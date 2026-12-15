import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '../stores/userStore'
import HomeView from '../views/HomeView.vue'

// meta.connecte : il faut etre connecte
// meta.admin    : il faut avoir le role Administrateur
// meta.invite   : seulement si on n'est PAS connecte (connexion, inscription)
const routes = [
  { path: '/', name: 'accueil', component: HomeView },
  { path: '/connexion', name: 'connexion', component: () => import('../views/ConnexionView.vue'), meta: { invite: true } },
  { path: '/inscription', name: 'inscription', component: () => import('../views/InscriptionView.vue'), meta: { invite: true } },
  { path: '/profil', name: 'profil', component: () => import('../views/ProfilView.vue'), meta: { connecte: true } },

  { path: '/declarations', name: 'declarations', component: () => import('../views/DeclarationsView.vue'), meta: { connecte: true } },
  { path: '/declarations/nouvelle', name: 'nouvelle-declaration', component: () => import('../views/DeclarationFormView.vue'), meta: { connecte: true } },
  { path: '/declarations/:id', name: 'declaration', component: () => import('../views/DeclarationDetailView.vue'), meta: { connecte: true } },
  { path: '/declarations/:id/modifier', name: 'modifier-declaration', component: () => import('../views/DeclarationFormView.vue'), meta: { connecte: true } },

  { path: '/objets', name: 'objets', component: () => import('../views/ObjetsView.vue'), meta: { connecte: true } },
  { path: '/objets/:id', name: 'objet', component: () => import('../views/ObjetDetailView.vue'), meta: { connecte: true } },

  { path: '/reclamations', name: 'reclamations', component: () => import('../views/ReclamationsView.vue'), meta: { connecte: true } },

  { path: '/admin/categories', name: 'admin-categories', component: () => import('../views/admin/CategoriesView.vue'), meta: { connecte: true, admin: true } },
  { path: '/admin/lieux', name: 'admin-lieux', component: () => import('../views/admin/LieuxView.vue'), meta: { connecte: true, admin: true } },
  { path: '/admin/roles', name: 'admin-roles', component: () => import('../views/admin/RolesView.vue'), meta: { connecte: true, admin: true } },
  { path: '/admin/utilisateurs', name: 'admin-utilisateurs', component: () => import('../views/admin/UtilisateursView.vue'), meta: { connecte: true, admin: true } },

  { path: '/:pathMatch(.*)*', name: 'introuvable', component: () => import('../views/NotFoundView.vue') }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  }
})

// Protection des routes : verifie avant chaque changement de page
router.beforeEach(to => {
  const auth = useUserStore()

  if (to.meta.connecte && !auth.estConnecte) {
    // on garde la page demandee pour y revenir apres la connexion
    return { name: 'connexion', query: { redirection: to.fullPath } }
  }

  if (to.meta.admin && !auth.estAdmin) {
    return { name: 'accueil' }
  }

  if (to.meta.invite && auth.estConnecte) {
    return { name: 'accueil' }
  }
})

export default router
