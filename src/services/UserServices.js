import http from './http'

//Services pour l'authentification (/utilisateurs/login et inscription)

const useUsers = () => {

    //Connexion : renvoie { message, token, utilisateur }
    const login = async (email, password) => {
        try {
            const result = await http.post('/utilisateurs/login', { email, password })
            return result.data
        } catch (err) {
            console.log("erreur de connexion", err)
            throw err
        }
    }

    //Inscription d'un nouvel utilisateur
    const register = async (utilisateur) => {
        try {
            const result = await http.post('/utilisateurs', utilisateur)
            return result.data
        } catch (err) {
            console.log("erreur d'inscription", err)
            throw err
        }
    }

    return {
        login,
        register
    }
}

export default useUsers
