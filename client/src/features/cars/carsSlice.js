import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { carService } from '../../services/api.service';

// Fetch all cars
export const fetchCars = createAsyncThunk(
  'cars/fetchCars',
  async (_, { rejectWithValue }) => {
    try {
      const response = await carService.getAllCars();
      if (response.data.success) {
        return response.data.data;
      }
      throw new Error(response.data.message || 'Failed to fetch cars');
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// Fetch car by ID
export const fetchCarById = createAsyncThunk(
  'cars/fetchCarById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await carService.getCarById(id);
      if (response.data.success) {
        return response.data.data;
      }
      throw new Error(response.data.message || 'Failed to fetch car');
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// Create car
export const createCar = createAsyncThunk(
  'cars/createCar',
  async (carData, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      
      // Append non-file fields
      Object.keys(carData).forEach(key => {
        if (key !== 'images' && carData[key] !== undefined && carData[key] !== null) {
          formData.append(key, carData[key]);
        }
      });
      
      // Append images
      if (carData.images && carData.images.length > 0) {
        carData.images.forEach(image => {
          if (image instanceof File) {
            formData.append('images', image);
          }
        });
      }

      const response = await carService.createCar(formData);
      if (response.data.success) {
        return response.data.data;
      }
      throw new Error(response.data.message || 'Failed to create car');
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// Update car
export const updateCar = createAsyncThunk(
  'cars/updateCar',
  async ({ id, carData }, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      
      // Append non-file fields
      Object.keys(carData).forEach(key => {
        if (key !== 'images' && carData[key] !== undefined && carData[key] !== null) {
          formData.append(key, carData[key]);
        }
      });
      
      // Append images
      if (carData.images && carData.images.length > 0) {
        carData.images.forEach(image => {
          if (image instanceof File) {
            formData.append('images', image);
          }
        });
      }

      const response = await carService.updateCar(id, formData);
      if (response.data.success) {
        return response.data.data;
      }
      throw new Error(response.data.message || 'Failed to update car');
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// Delete car
export const deleteCar = createAsyncThunk(
  'cars/deleteCar',
  async (id, { rejectWithValue }) => {
    try {
      const response = await carService.deleteCar(id);
      if (response.data.success) {
        return id;
      }
      throw new Error(response.data.message || 'Failed to delete car');
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// Update car status
export const updateCarStatus = createAsyncThunk(
  'cars/updateCarStatus',
  async ({ id, statusData }, { rejectWithValue }) => {
    try {
      const response = await carService.updateCarStatus(id, statusData);
      if (response.data.success) {
        return { id, ...response.data.data };
      }
      throw new Error(response.data.message || 'Failed to update car status');
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

const initialState = {
  cars: [],
  selectedCar: null,
  loading: false,
  error: null,
};

const carsSlice = createSlice({
  name: 'cars',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearSelectedCar: (state) => {
      state.selectedCar = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch cars
      .addCase(fetchCars.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCars.fulfilled, (state, action) => {
        state.loading = false;
        state.cars = action.payload;
      })
      .addCase(fetchCars.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch car by ID
      .addCase(fetchCarById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCarById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedCar = action.payload;
      })
      .addCase(fetchCarById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create car
      .addCase(createCar.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createCar.fulfilled, (state, action) => {
        state.loading = false;
        state.cars.push(action.payload);
      })
      .addCase(createCar.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update car
      .addCase(updateCar.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateCar.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.cars.findIndex(car => car._id === action.payload._id);
        if (index !== -1) {
          state.cars[index] = action.payload;
        }
        if (state.selectedCar && state.selectedCar._id === action.payload._id) {
          state.selectedCar = action.payload;
        }
      })
      .addCase(updateCar.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Delete car
      .addCase(deleteCar.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteCar.fulfilled, (state, action) => {
        state.loading = false;
        state.cars = state.cars.filter(car => car._id !== action.payload);
        if (state.selectedCar && state.selectedCar._id === action.payload) {
          state.selectedCar = null;
        }
      })
      .addCase(deleteCar.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update car status
      .addCase(updateCarStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateCarStatus.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.cars.findIndex(car => car._id === action.payload.id);
        if (index !== -1) {
          state.cars[index] = { ...state.cars[index], ...action.payload };
        }
        if (state.selectedCar && state.selectedCar._id === action.payload.id) {
          state.selectedCar = { ...state.selectedCar, ...action.payload };
        }
      })
      .addCase(updateCarStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, clearSelectedCar } = carsSlice.actions;
export default carsSlice.reducer; 