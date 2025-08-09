import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { reservationService } from '../../services/api.service';

// Get user reservations
export const fetchUserReservations = createAsyncThunk(
  'reservations/fetchUserReservations',
  async (_, { rejectWithValue }) => {
    try {
      console.log('[DEBUG] fetchUserReservations: Début de la requête...');
      const response = await reservationService.getUserReservations();
      console.log('[DEBUG] fetchUserReservations: Réponse reçue:', response);
      
      if (response.data.success) {
        console.log('[DEBUG] fetchUserReservations: Succès, données:', response.data.data);
        return response.data.data;
      }
      console.error('[DEBUG] fetchUserReservations: Échec:', response.data.message);
      throw new Error(response.data.message || 'Failed to fetch reservations');
    } catch (error) {
      console.error('[DEBUG] fetchUserReservations: Erreur:', error);
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// Get all reservations (admin)
export const fetchAllReservations = createAsyncThunk(
  'reservations/fetchAllReservations',
  async (_, { rejectWithValue }) => {
    try {
      const response = await reservationService.getAllReservations();
      if (response.data.success) {
        return response.data.data;
      }
      throw new Error(response.data.message || 'Failed to fetch reservations');
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// Create reservation
export const createReservation = createAsyncThunk(
  'reservations/createReservation',
  async (reservationData, { rejectWithValue }) => {
    try {
      const response = await reservationService.createReservation(reservationData);
      if (response.data.success) {
        return response.data.data;
      }
      throw new Error(response.data.message || 'Failed to create reservation');
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// Create complete reservation with notifications
export const createCompleteReservation = createAsyncThunk(
  'reservations/createCompleteReservation',
  async (reservationData, { rejectWithValue }) => {
    try {
      const response = await reservationService.createCompleteReservation(reservationData);
      
      // Vérifier si la réponse a la structure attendue
      if (response && response.data) {
        if (response.data.success) {
          return response.data.data;
        } else {
          console.error('❌ [SLICE] Erreur dans la réponse:', response.data.message);
          throw new Error(response.data.message || 'Erreur lors de la création de la réservation');
        }
      } else {
        console.error('❌ [SLICE] Structure de réponse inattendue:', response);
        throw new Error('Réponse du serveur inattendue');
      }
    } catch (error) {
      console.error('💥 [SLICE] Erreur dans createCompleteReservation:', error);
      
      // Gestion des erreurs détaillée
      if (error.response) {
        // Erreur HTTP avec réponse du serveur
        const errorMessage = error.response.data?.message || 
                           error.response.data?.error || 
                           `Erreur ${error.response.status}: ${error.response.statusText}`;
        console.error('❌ [SLICE] Erreur HTTP:', errorMessage);
        return rejectWithValue(errorMessage);
      } else if (error.request) {
        // Erreur de réseau
        console.error('❌ [SLICE] Erreur réseau:', error.request);
        return rejectWithValue('Erreur de connexion au serveur');
      } else {
        // Autres erreurs
        console.error('❌ [SLICE] Erreur:', error.message);
        return rejectWithValue(error.message || 'Erreur inconnue');
      }
    }
  }
);

// Update reservation
export const updateReservation = createAsyncThunk(
  'reservations/updateReservation',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await reservationService.updateReservation(id, data);
      if (response.data.success) {
        return response.data.data;
      }
      throw new Error(response.data.message || 'Failed to update reservation');
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// Cancel reservation
export const cancelReservation = createAsyncThunk(
  'reservations/cancelReservation',
  async (id, { rejectWithValue }) => {
    try {
      const response = await reservationService.cancelReservation(id);
      if (response.data.success) {
        return { id, ...response.data.data };
      }
      throw new Error(response.data.message || 'Failed to cancel reservation');
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// Confirm reservation
export const confirmReservation = createAsyncThunk(
  'reservations/confirmReservation',
  async (id, { rejectWithValue }) => {
    try {
      const response = await reservationService.confirmReservation(id);
      if (response.data.success) {
        return { id, ...response.data.data };
      }
      throw new Error(response.data.message || 'Failed to confirm reservation');
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// Check availability
export const checkAvailability = createAsyncThunk(
  'reservations/checkAvailability',
  async ({ carId, startDate, endDate }, { rejectWithValue }) => {
    try {
      const response = await reservationService.checkAvailability(carId, startDate, endDate);
      if (response.data.success) {
        return response.data.data;
      }
      throw new Error(response.data.message || 'Failed to check availability');
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// Fetch car reservations
export const fetchCarReservations = createAsyncThunk(
  'reservations/fetchCarReservations',
  async (carId, { rejectWithValue }) => {
    try {
      const response = await reservationService.getCarReservations(carId);
      if (response.data.success) {
        return response.data.data;
      }
      throw new Error(response.data.message || 'Failed to fetch car reservations');
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// Fetch reservation by ID
export const fetchReservationById = createAsyncThunk(
  'reservations/fetchReservationById',
  async (reservationId, { rejectWithValue }) => {
    try {
      const response = await reservationService.getReservationById(reservationId);
      if (response.data.success) {
        return response.data.data;
      }
      throw new Error(response.data.message || 'Failed to fetch reservation');
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

const initialState = {
  userReservations: [],
  allReservations: [],
  selectedReservation: null,
  reservations: [],
  isAvailable: false,
  loading: false,
  error: null,
};

const reservationsSlice = createSlice({
  name: 'reservations',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearSelectedReservation: (state) => {
      state.selectedReservation = null;
    },
    clearAvailabilityCheck: (state) => {
      state.isAvailable = false;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch user reservations
      .addCase(fetchUserReservations.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUserReservations.fulfilled, (state, action) => {
        state.loading = false;
        state.userReservations = action.payload;
      })
      .addCase(fetchUserReservations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch all reservations
      .addCase(fetchAllReservations.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAllReservations.fulfilled, (state, action) => {
        state.loading = false;
        state.allReservations = action.payload;
      })
      .addCase(fetchAllReservations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create reservation
      .addCase(createReservation.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createReservation.fulfilled, (state, action) => {
        state.loading = false;
        state.userReservations.push(action.payload);
        state.selectedReservation = action.payload;
      })
      .addCase(createReservation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create complete reservation
      .addCase(createCompleteReservation.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createCompleteReservation.fulfilled, (state, action) => {
        state.loading = false;
        state.userReservations.push(action.payload);
        state.selectedReservation = action.payload;
      })
      .addCase(createCompleteReservation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        console.error('❌ [REDUX] createCompleteReservation.rejected:', action.payload);
      })
      // Update reservation
      .addCase(updateReservation.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateReservation.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.userReservations.findIndex(r => r._id === action.payload._id);
        if (index !== -1) {
          state.userReservations[index] = action.payload;
        }
        const allIndex = state.allReservations.findIndex(r => r._id === action.payload._id);
        if (allIndex !== -1) {
          state.allReservations[allIndex] = action.payload;
        }
      })
      .addCase(updateReservation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Cancel reservation
      .addCase(cancelReservation.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(cancelReservation.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.userReservations.findIndex(r => r._id === action.payload.id || r._id === action.payload._id);
        if (index !== -1) {
          state.userReservations[index] = { ...state.userReservations[index], ...action.payload, statut: 'annulée', status: 'annulée' };
        }
        const allIndex = state.allReservations.findIndex(r => r._id === action.payload.id || r._id === action.payload._id);
        if (allIndex !== -1) {
          state.allReservations[allIndex] = { ...state.allReservations[allIndex], ...action.payload, statut: 'annulée', status: 'annulée' };
        }
      })
      .addCase(cancelReservation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Confirm reservation
      .addCase(confirmReservation.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(confirmReservation.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.userReservations.findIndex(r => r._id === action.payload.id);
        if (index !== -1) {
          state.userReservations[index].status = 'confirmée';
        }
        const allIndex = state.allReservations.findIndex(r => r._id === action.payload.id);
        if (allIndex !== -1) {
          state.allReservations[allIndex].status = 'confirmée';
        }
      })
      .addCase(confirmReservation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Check availability
      .addCase(checkAvailability.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(checkAvailability.fulfilled, (state, action) => {
        state.loading = false;
        state.isAvailable = action.payload.disponible || action.payload.available;
      })
      .addCase(checkAvailability.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.isAvailable = false;
      })
      // Fetch car reservations
      .addCase(fetchCarReservations.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCarReservations.fulfilled, (state, action) => {
        state.loading = false;
        state.reservations = action.payload;
      })
      .addCase(fetchCarReservations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch reservation by ID
      .addCase(fetchReservationById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchReservationById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedReservation = action.payload;
      })
      .addCase(fetchReservationById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, clearSelectedReservation, clearAvailabilityCheck } = reservationsSlice.actions;
export default reservationsSlice.reducer; 