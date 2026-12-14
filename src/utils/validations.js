// Petites fonctions de validation reutilisees dans les formulaires

export function estVide(valeur) {
  return valeur === null || valeur === undefined || String(valeur).trim() === ''
}

export function emailValide(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function telephoneValide(telephone) {
  // 10 chiffres, avec ou sans espaces / tirets. ex: 613-555-1234
  return /^\d{10}$/.test(String(telephone).replace(/[\s-]/g, ''))
}

export function codePostalValide(codePostal) {
  // Format canadien : K1A 0B1
  return /^[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d$/.test(codePostal)
}

export function imageValide(fichier) {
  const types = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
  return types.includes(fichier.type) && fichier.size <= 5 * 1024 * 1024 // 5 Mo
}
