import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'

// Bootstrap (design responsive)
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import './style.css'

/* import the fontawesome core */
import { library } from '@fortawesome/fontawesome-svg-core'
/* import font awesome icon component */
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
/* import specific icons */
import {
  faArrowLeft,
  faBullhorn,
  faCalendar,
  faCirclePlus,
  faCircleQuestion,
  faCircleUser,
  faImage,
  faImages,
  faLocationDot,
  faLock,
  faMagnifyingGlass,
  faPen,
  faRotate,
  faTag,
  faTags,
  faThumbsUp,
  faTrash,
  faUpload,
  faUser,
  faUsers
} from '@fortawesome/free-solid-svg-icons'
/* add icons to the library */
library.add(faArrowLeft, faBullhorn, faCalendar, faCirclePlus, faCircleQuestion, faCircleUser, faImage, faImages, faLocationDot, faLock, faMagnifyingGlass, faPen, faRotate, faTag, faTags, faThumbsUp, faTrash, faUpload, faUser, faUsers)

import App from './App.vue'
import router from './router'

const app = createApp(App)

// Pinia + plugin pour garder le store apres un rafraichissement de la page
const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

app.use(pinia)   // gestion d'etat
app.use(router)  // navigation entre les pages

app.component('font-awesome-icon', FontAwesomeIcon)
app.mount('#app')
