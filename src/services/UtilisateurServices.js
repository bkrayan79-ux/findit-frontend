import http from './http'

//Services pour les routes de l'API liees aux utilisateurs (/utilisateurs)

const useUtilisateurs = () => {

    //Lire tous les utilisateurs
    const getAllUtilisateurs = async () => {
        try {
            const result = await http.get('/utilisateurs')
            return result.data
        } catch (err) {
            console.log("erreur de lecture des utilisateurs", err)
            throw err
        }
    }

    //Lire un element par son id
    const getUtilisateurById = async (id) => {
        try {
            const result = await http.get(`/utilisateurs/${id}`)
            return result.data
        } catch (err) {
            console.log("erreur de lecture de l'utilisateur", err)
            throw err
        }
    }

    //Ajouter
    const addUtilisateur = async (donnees) => {
        try {
            const result = await http.post('/utilisateurs', donnees)
            return result.data
        } catch (err) {
            console.log("erreur d'ajout de l'utilisateur", err)
            throw err
        }
    }

    //Modifier
    const updateUtilisateur = async (id, donnees) => {
        try {
            const result = await http.put(`/utilisateurs/${id}`, donnees)
            return result.data
        } catch (err) {
            console.log("erreur de modification de l'utilisateur", err)
            throw err
        }
    }

    //Supprimer
    const deleteUtilisateur = async (id) => {
        try {
            const result = await http.delete(`/utilisateurs/${id}`)
            return result.data
        } catch (err) {
            console.log("erreur de suppression de l'utilisateur", err)
            throw err
        }
    }

    return {
        getAllUtilisateurs,
        getUtilisateurById,
        addUtilisateur,
        updateUtilisateur,
        deleteUtilisateur
    }
}

export default useUtilisateurs
