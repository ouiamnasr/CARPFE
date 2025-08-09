import axios from 'axios';
import { API_ENDPOINTS, getAuthHeaders, getMultipartHeaders } from '../config/api';

class CarService {
  async getAllCars() {
    try {
      const response = await axios.get(API_ENDPOINTS.CARS.LIST);
      return {
        success: true,
        data: response.data.data
      };
    } catch (error) {
      console.error('Error fetching cars:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch cars'
      };
    }
  }

  async getCarById(id) {
    try {
      const response = await axios.get(`${API_ENDPOINTS.CARS.DETAILS}/${id}`);
      return {
        success: true,
        data: response.data.data
      };
    } catch (error) {
      console.error('Error fetching car:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to fetch car details'
      };
    }
  }

  async createCar(carData) {
    try {
      const formData = new FormData();
      
      // Add all car data to FormData
      Object.keys(carData).forEach(key => {
        if (key === 'images') {
          if (carData[key] && carData[key].length > 0) {
            carData[key].forEach((image, index) => {
              if (image instanceof File) {
                formData.append(`images`, image);
              }
            });
          }
        } else if (carData[key] !== undefined && carData[key] !== null) {
          // Convert numbers to strings and handle empty strings
          if (typeof carData[key] === 'number') {
            formData.append(key, carData[key].toString());
          } else {
            formData.append(key, carData[key].toString());
          }
        }
      });

      // Add required fields if missing
      if (!formData.get('statut')) {
        formData.append('statut', 'disponible');
      }

      // Log form data for debugging
      console.log('Form data being sent:');
      for (let [key, value] of formData.entries()) {
        console.log(key, ':', value);
      }

      const response = await axios.post(
        API_ENDPOINTS.CARS.CREATE,
        formData,
        {
          headers: {
            ...getMultipartHeaders(),
            'Accept': 'application/json'
          }
        }
      );

      if (response.data.success) {
        return {
          success: true,
          data: response.data.data
        };
      } else {
        throw new Error(response.data.message || 'Failed to create car');
      }
    } catch (error) {
      console.error('Error creating car:', error);
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Failed to create car'
      };
    }
  }

  async updateCar(id, carData) {
    try {
      const formData = new FormData();
      
      // Add all car data to FormData
      Object.keys(carData).forEach(key => {
        if (key === 'images') {
          // Handle new images (File objects)
          if (carData[key] && carData[key].length > 0) {
            carData[key].forEach(image => {
              if (image instanceof File) {
                formData.append('images', image);
              }
            });
          }
        } else if (key === 'imagesToKeep') {
          // 🔧 NOUVEAU: Envoyer les images existantes à conserver
          if (carData[key] && carData[key].length > 0) {
            carData[key].forEach(image => {
              formData.append('imagesToKeep', JSON.stringify(image));
            });
            console.log('🔧 [CAR-SERVICE] Images à conserver envoyées:', carData[key].length);
          }
        } else if (carData[key] !== undefined && carData[key] !== null && carData[key] !== '') {
          // Convert numbers to strings
          if (typeof carData[key] === 'number') {
            formData.append(key, carData[key].toString());
          } else {
            formData.append(key, carData[key]);
          }
        }
      });

      const response = await axios.put(
        `${API_ENDPOINTS.CARS.UPDATE}/${id}`,
        formData,
        {
          headers: {
            ...getMultipartHeaders(),
            'Accept': 'application/json'
          }
        }
      );

      if (response.data.success) {
        return {
          success: true,
          data: response.data.data
        };
      } else {
        throw new Error(response.data.message || 'Failed to update car');
      }
    } catch (error) {
      console.error('Error updating car:', error);
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Failed to update car'
      };
    }
  }

  async deleteCar(id) {
    try {
      const response = await axios.delete(
        `${API_ENDPOINTS.CARS.DELETE}/${id}`,
        { 
          headers: {
            ...getAuthHeaders(),
            'Accept': 'application/json'
          }
        }
      );
      return {
        success: true,
        data: response.data.data
      };
    } catch (error) {
      console.error('Error deleting car:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Failed to delete car'
      };
    }
  }

  async updateCarStatus(id, statusData) {
    try {
      const response = await axios.put(
        `${API_ENDPOINTS.CARS.UPDATE}/${id}/status`,
        statusData,
        {
          headers: {
            ...getAuthHeaders(),
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          }
        }
      );

      if (response.data.success) {
        return {
          success: true,
          data: response.data.data
        };
      } else {
        throw new Error(response.data.message || 'Failed to update car status');
      }
    } catch (error) {
      console.error('Error updating car status:', error);
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Failed to update car status'
      };
    }
  }

  // Helper method to check if a URL is a Cloudinary URL
  isCloudinaryUrl(url) {
    return url && typeof url === 'string' && url.includes('cloudinary.com');
  }
}

export default new CarService(); 