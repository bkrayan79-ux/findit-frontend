import http from './http'

//Services pour les routes de l'API liees aux lieux (/lieux)

const useLieux = () => {

    //Lire tous les lieux
    const getAllLieux = async (page = 1, limite = 10) => {
        try {
            const result = await http.get('/lieux', { params: { page, limite } })
            return result.data
        } catch (err) {
            console.log("erreur de lecture des lieux", err)
            throw err
        }
    }

    //Lire un element par son id
    const getLieuById = async (id) => {
        try {
            const result = await http.get(`/lieux/${id}`)
            return result.data
        } catch (err) {
            console.log("erreur de lecture du lieu", err)
            throw err
        }
    }

    //Ajouter
    const addLieu = async (donnees) => {
        try {
            const result = await http.post('/lieux', donnees)
            return result.data
        } catch (err) {
            console.log("erreur d'ajout du lieu", err)
            throw err
        }
    }

    //Modifier
    const updateLieu = async (id, donnees) => {
        try {
            const result = await http.put(`/lieux/${id}`, donnees)
            return result.data
        } catch (err) {
            console.log("erreur de modification du lieu", err)
            throw err
        }
    }

    //Supprimer
    const deleteLieu = async (id) => {
        try {
            const result = await http.delete(`/lieux/${id}`)
            return result.data
        } catch (err) {
            console.log("erreur de suppression du lieu", err)
            throw err
        }
    }

    return {
        getAllLieux,
        getLieuById,
        addLieu,
        updateLieu,
        deleteLieu
    }
}

export default useLieux
