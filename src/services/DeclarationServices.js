import http from './http'

//Services pour les routes de l'API liees aux declarations (/declarations)

const useDeclarations = () => {

    //Lire toutes les declarations
    const getAllDeclarations = async (page = 1, limite = 10) => {
        try {
            const result = await http.get('/declarations', { params: { page, limite } })
            return result.data
        } catch (err) {
            console.log("erreur de lecture des declarations", err)
            throw err
        }
    }

    //Lire un element par son id
    const getDeclarationById = async (id) => {
        try {
            const result = await http.get(`/declarations/${id}`)
            return result.data
        } catch (err) {
            console.log("erreur de lecture de la declaration", err)
            throw err
        }
    }

    //Ajouter
    const addDeclaration = async (donnees) => {
        try {
            const result = await http.post('/declarations', donnees)
            return result.data
        } catch (err) {
            console.log("erreur d'ajout de la declaration", err)
            throw err
        }
    }

    //Modifier
    const updateDeclaration = async (id, donnees) => {
        try {
            const result = await http.put(`/declarations/${id}`, donnees)
            return result.data
        } catch (err) {
            console.log("erreur de modification de la declaration", err)
            throw err
        }
    }

    //Supprimer
    const deleteDeclaration = async (id) => {
        try {
            const result = await http.delete(`/declarations/${id}`)
            return result.data
        } catch (err) {
            console.log("erreur de suppression de la declaration", err)
            throw err
        }
    }

    return {
        getAllDeclarations,
        getDeclarationById,
        addDeclaration,
        updateDeclaration,
        deleteDeclaration
    }
}

export default useDeclarations
