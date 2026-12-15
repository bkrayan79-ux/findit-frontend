import { defineStore } from 'pinia'
import { ref } from 'vue'
import usePhotos from '../services/PhotoServices'

// Store des photos des objets
export const usePhotoStore = defineStore('photo', () => {
  const { getAllPhotos, addPhoto, updatePhoto, deletePhoto } = usePhotos()

  const tous = ref([])

  // Charger toutes les photos (100 max) pour retrouver celles de chaque objet
  async function chargerTout() {
    const reponse = await getAllPhotos(1, 100)
    tous.value = reponse.photos
    return tous.value
  }

  // Les photos d'un objet
  function photosDe(idObjet) {
    return tous.value.filter(photo => Number(photo.id_objet) === Number(idObjet))
  }

  // La premiere photo d'un objet (pour les cartes)
  function premierePhoto(idObjet) {
    return photosDe(idObjet)[0] || null
  }

  async function ajouter(idObjet, fichier) {
    const reponse = await addPhoto(idObjet, fichier)
    tous.value.push(reponse)
    return reponse
  }

  async function remplacer(id, fichier) {
    const reponse = await updatePhoto(id, fichier)
    const index = tous.value.findIndex(photo => photo.id_photo === id)
    if (index !== -1) tous.value[index] = reponse
    return reponse
  }

  async function supprimer(id) {
    await deletePhoto(id)
    tous.value = tous.value.filter(photo => photo.id_photo !== id)
  }

  return { tous, chargerTout, photosDe, premierePhoto, ajouter, remplacer, supprimer }
})
