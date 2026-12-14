// Fonctions d'affichage
import { BACKEND } from '../services/http'

export function formaterDate(date) {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('fr-CA', { year: 'numeric', month: 'long', day: 'numeric' })
}

// Les photos sont enregistrees par le backend sous la forme "uploads/123.png"
export function urlImage(chemin) {
  if (!chemin) return ''
  if (chemin.startsWith('http')) return chemin
  return BACKEND + (chemin.startsWith('/') ? chemin : '/' + chemin)
}

// Date du jour au format AAAA-MM-JJ (pour les champs <input type="date">)
export function aujourdhui() {
  return new Date().toISOString().slice(0, 10)
}
