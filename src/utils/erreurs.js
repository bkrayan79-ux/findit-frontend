// Transforme une erreur axios en message lisible pour l'utilisateur
export function messageErreur(error) {
  if (!error.response) {
    return 'Impossible de joindre le serveur. Le backend est-il demarre (port 3001) ?'
  }

  const donnees = error.response.data

  // Erreurs de express-validator : { erreurs: [{ champ, message }] }
  if (donnees && Array.isArray(donnees.erreurs)) {
    return donnees.erreurs.map(e => e.message).join(' - ')
  }

  if (donnees && donnees.message) {
    return donnees.message
  }

  return 'Une erreur est survenue (code ' + error.response.status + ')'
}
