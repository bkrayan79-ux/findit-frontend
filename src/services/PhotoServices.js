import http from './http'

//Services pour les routes de l'API liees aux photos (/photos)
//Upload avec Multer : on envoie un FormData avec le champ "image"

const usePhotos = () => {

    //Lire toutes les photos
    const getAllPhotos = async (page = 1, limite = 10) => {
        try {
            const result = await http.get('/photos', { params: { page, limite } })
            return result.data
        } catch (err) {
            console.log("erreur de lecture des photos", err)
            throw err
        }
    }

    //Lire une photo par son id
    const getPhotoById = async (id) => {
        try {
            const result = await http.get(`/photos/${id}`)
            return result.data
        } catch (err) {
            console.log("erreur de lecture de la photo", err)
            throw err
        }
    }

    //Ajouter une photo (form-data : id_objet + image)
    const addPhoto = async (idObjet, fichier) => {
        try {
            const formData = new FormData()
            formData.append('id_objet', idObjet)
            formData.append('image', fichier)
            const result = await http.post('/photos', formData)
            return result.data
        } catch (err) {
            console.log("erreur d'ajout de la photo", err)
            throw err
        }
    }

    //Modifier une photo (form-data : image)
    const updatePhoto = async (id, fichier) => {
        try {
            const formData = new FormData()
            formData.append('image', fichier)
            const result = await http.put(`/photos/${id}`, formData)
            return result.data
        } catch (err) {
            console.log("erreur de modification de la photo", err)
            throw err
        }
    }

    //Supprimer une photo
    const deletePhoto = async (id) => {
        try {
            const result = await http.delete(`/photos/${id}`)
            return result.data
        } catch (err) {
            console.log("erreur de suppression de la photo", err)
            throw err
        }
    }

    return {
        getAllPhotos,
        getPhotoById,
        addPhoto,
        updatePhoto,
        deletePhoto
    }
}

export default usePhotos
