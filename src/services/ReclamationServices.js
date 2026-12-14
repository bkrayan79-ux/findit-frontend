import http from './http'

//Services pour les routes de l'API liees aux reclamations (/reclamations)

const useReclamations = () => {

    //Lire toutes les reclamations
    const getAllReclamations = async (page = 1, limite = 10) => {
        try {
            const result = await http.get('/reclamations', { params: { page, limite } })
            return result.data
        } catch (err) {
            console.log("erreur de lecture des reclamations", err)
            throw err
        }
    }

    //Lire un element par son id
    const getReclamationById = async (id) => {
        try {
            const result = await http.get(`/reclamations/${id}`)
            return result.data
        } catch (err) {
            console.log("erreur de lecture de la reclamation", err)
            throw err
        }
    }

    //Ajouter
    const addReclamation = async (donnees) => {
        try {
            const result = await http.post('/reclamations', donnees)
            return result.data
        } catch (err) {
            console.log("erreur d'ajout de la reclamation", err)
            throw err
        }
    }

    //Modifier
    const updateReclamation = async (id, donnees) => {
        try {
            const result = await http.put(`/reclamations/${id}`, donnees)
            return result.data
        } catch (err) {
            console.log("erreur de modification de la reclamation", err)
            throw err
        }
    }

    //Supprimer
    const deleteReclamation = async (id) => {
        try {
            const result = await http.delete(`/reclamations/${id}`)
            return result.data
        } catch (err) {
            console.log("erreur de suppression de la reclamation", err)
            throw err
        }
    }

    return {
        getAllReclamations,
        getReclamationById,
        addReclamation,
        updateReclamation,
        deleteReclamation
    }
}

export default useReclamations
