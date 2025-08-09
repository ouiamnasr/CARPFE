import axios from '../utils/axiosConfig';

const documentService = {
  // Upload des documents pour une réservation
  uploadDocuments: async (reservationId, files) => {
    try {
      const formData = new FormData();
      
      // Ajouter les fichiers au FormData
      if (files.identityFront) {
        formData.append('identityFront', files.identityFront);
      }
      if (files.identityBack) {
        formData.append('identityBack', files.identityBack);
      }
      if (files.licenseFront) {
        formData.append('licenseFront', files.licenseFront);
      }
      if (files.licenseBack) {
        formData.append('licenseBack', files.licenseBack);
      }

      const response = await axios.post(
        `/reservations/${reservationId}/upload-documents`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      return {
        success: true,
        data: response.data.data,
        message: response.data.message
      };
    } catch (error) {
      console.error('Erreur upload documents:', error);
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Erreur lors de l\'upload'
      };
    }
  },

  // Télécharger le contrat de location
  downloadContract: async (reservationId) => {
    try {
      const response = await axios.get(
        `/reservations/${reservationId}/download-contract`,
        {
          responseType: 'blob', // Important pour les fichiers
        }
      );

      // Créer un lien de téléchargement
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `contrat-reservation-${reservationId}.html`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      return {
        success: true,
        message: 'Contrat téléchargé avec succès'
      };
    } catch (error) {
      console.error('Erreur téléchargement contrat:', error);
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Erreur lors du téléchargement'
      };
    }
  },

  // Prévisualiser le contrat de location
  previewContract: async (reservationId) => {
    try {
      const response = await axios.get(
        `/reservations/${reservationId}/preview-contract`
      );

      return {
        success: true,
        data: response.data.contractHtml || response.data.data,
        message: 'Contrat généré avec succès'
      };
    } catch (error) {
      console.error('Erreur prévisualisation contrat:', error);
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Erreur lors de la prévisualisation'
      };
    }
  },

  // Obtenir les détails d'une réservation
  getReservationDetails: async (reservationId) => {
    try {
      const response = await axios.get(`/reservations/${reservationId}/details`);
      
      return {
        success: true,
        data: response.data.data
      };
    } catch (error) {
      console.error('Erreur récupération détails réservation:', error);
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Erreur lors de la récupération'
      };
    }
  }
};

export default documentService; 