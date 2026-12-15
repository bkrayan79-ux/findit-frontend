import http from './http'

//Services pour les routes de l'API liees aux roles (/roles)

const useRoles = () => {

    //Lire tous les roles
    const getAllRoles = async () => {
        try {
            const result = await http.get('/roles')
            return result.data
        } catch (err) {
            console.log("erreur de lecture des roles", err)
            throw err
        }
    }

    //Lire un element par son id
    const getRoleById = async (id) => {
        try {
            const result = await http.get(`/roles/${id}`)
            return result.data
        } catch (err) {
            console.log("erreur de lecture du role", err)
            throw err
        }
    }

    //Ajouter
    const addRole = async (donnees) => {
        try {
            const result = await http.post('/roles', donnees)
            return result.data
        } catch (err) {
            console.log("erreur d'ajout du role", err)
            throw err
        }
    }

    //Modifier
    const updateRole = async (id, donnees) => {
        try {
            const result = await http.put(`/roles/${id}`, donnees)
            return result.data
        } catch (err) {
            console.log("erreur de modification du role", err)
            throw err
        }
    }

    //Supprimer
    const deleteRole = async (id) => {
        try {
            const result = await http.delete(`/roles/${id}`)
            return result.data
        } catch (err) {
            console.log("erreur de suppression du role", err)
            throw err
        }
    }

    return {
        getAllRoles,
        getRoleById,
        addRole,
        updateRole,
        deleteRole
    }
}

export default useRoles
