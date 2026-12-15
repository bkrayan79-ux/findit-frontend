import http from './http'

//Services pour les routes de l'API liees aux objets (/objets)

const useObjets = () => {

    //Lire tous les objets
    const getAllObjets = async (page = 1, limite = 10) => {
        try {
            const result = await http.get('/objets', { params: { page, limite } })
            return result.data
        } catch (err) {
            console.log("erreur de lecture des objets", err)
            throw err
        }
    }

    //Lire un element par son id
    const getObjetById = async (id) => {
        try {
            const result = await http.get(`/objets/${id}`)
            return result.data
        } catch (err) {
            console.log("erreur de lecture de l'objet", err)
            throw err
        }
    }

    //Ajouter
    const addObjet = async (donnees) => {
        try {
            const result = await http.post('/objets', donnees)
            return result.data
        } catch (err) {
            console.log("erreur d'ajout de l'objet", err)
            throw err
        }
    }

    //Modifier
    const updateObjet = async (id, donnees) => {
        try {
            const result = await http.put(`/objets/${id}`, donnees)
            return result.data
        } catch (err) {
            console.log("erreur de modification de l'objet", err)
            throw err
        }
    }

    //Supprimer
    const deleteObjet = async (id) => {
        try {
            const result = await http.delete(`/objets/${id}`)
            return result.data
        } catch (err) {
            console.log("erreur de suppression de l'objet", err)
            throw err
        }
    }

    return {
        getAllObjets,
        getObjetById,
        addObjet,
        updateObjet,
        deleteObjet
    }
}

export default useObjets
