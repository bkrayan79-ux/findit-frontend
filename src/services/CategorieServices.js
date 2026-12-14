import http from './http'

//Services pour les routes de l'API liees aux categories (/categories)

const useCategories = () => {

    //Lire toutes les categories
    const getAllCategories = async (page = 1, limite = 10) => {
        try {
            const result = await http.get('/categories', { params: { page, limite } })
            return result.data
        } catch (err) {
            console.log("erreur de lecture des categories", err)
            throw err
        }
    }

    //Lire un element par son id
    const getCategorieById = async (id) => {
        try {
            const result = await http.get(`/categories/${id}`)
            return result.data
        } catch (err) {
            console.log("erreur de lecture de la categorie", err)
            throw err
        }
    }

    //Ajouter
    const addCategorie = async (donnees) => {
        try {
            const result = await http.post('/categories', donnees)
            return result.data
        } catch (err) {
            console.log("erreur d'ajout de la categorie", err)
            throw err
        }
    }

    //Modifier
    const updateCategorie = async (id, donnees) => {
        try {
            const result = await http.put(`/categories/${id}`, donnees)
            return result.data
        } catch (err) {
            console.log("erreur de modification de la categorie", err)
            throw err
        }
    }

    //Supprimer
    const deleteCategorie = async (id) => {
        try {
            const result = await http.delete(`/categories/${id}`)
            return result.data
        } catch (err) {
            console.log("erreur de suppression de la categorie", err)
            throw err
        }
    }

    return {
        getAllCategories,
        getCategorieById,
        addCategorie,
        updateCategorie,
        deleteCategorie
    }
}

export default useCategories
