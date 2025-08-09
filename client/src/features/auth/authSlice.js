import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { authService } from '../../services/api.service';

// Check if user is authenticated
export const checkAuth = createAsyncThunk(
  'auth/checkAuth',
  async (_, { rejectWithValue }) => {
    try {
      const token = sessionStorage.getItem('accessToken');
      if (!token) {
        return rejectWithValue('No token found');
      }
      
      const response = await authService.getCurrentUser();
      return response.data.data;
    } catch (error) {
      // 🔧 GESTION SIMPLIFIÉE: Plus de vérification spéciale pour redémarrage serveur
      console.log('⚠️ [AUTH SLICE] Échec de vérification de l\'authentification:', error.response?.data?.message);
      
      sessionStorage.removeItem('accessToken');
      sessionStorage.removeItem('refreshToken');
      return rejectWithValue(error.response?.data?.message || 'Authentication failed');
    }
  }
);

// Login user
export const login = createAsyncThunk(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await authService.login(credentials);
      if (response.data.success) {
        return response.data.data;
      }
      throw new Error(response.data.message || 'Login failed');
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// Register user
export const register = createAsyncThunk(
  'auth/register',
  async (userData, { rejectWithValue }) => {
    try {
      const response = await authService.register(userData);
      if (response.data.success) {
        return response.data.data;
      }
      throw new Error(response.data.message || 'Registration failed');
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// Update user profile
export const updateProfile = createAsyncThunk(
  'auth/updateProfile',
  async (profileData, { rejectWithValue }) => {
    try {
      const response = await authService.updateProfile(profileData);
      if (response.data.success) {
        return response.data.data;
      }
      throw new Error(response.data.message || 'Profile update failed');
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// 🔧 AMÉLIORATION: État initial avec persistance de session seulement
const getInitialAuthState = () => {
  const accessToken = sessionStorage.getItem('accessToken');
  const refreshToken = sessionStorage.getItem('refreshToken');
  
  return {
    user: null,
    isAuthenticated: !!(accessToken && refreshToken), // Présumer authentifié si les tokens existent
    loading: false,
    error: null,
    accessToken: accessToken,
  };
};

const initialState = getInitialAuthState();

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.isAuthenticated = false;
      state.user = null;
      state.accessToken = null;
      sessionStorage.removeItem('accessToken');
      sessionStorage.removeItem('refreshToken');
    },
    clearError: (state) => {
      state.error = null;
    },
    setToken: (state, action) => {
      state.accessToken = action.payload;
      sessionStorage.setItem('accessToken', action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      // Check Auth
      .addCase(checkAuth.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(checkAuth.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload;
      })
      .addCase(checkAuth.rejected, (state, action) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.user = null;
        state.accessToken = null;
      })
      // Login
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        sessionStorage.setItem('accessToken', action.payload.accessToken);
        sessionStorage.setItem('refreshToken', action.payload.refreshToken);
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Register
      .addCase(register.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        sessionStorage.setItem('accessToken', action.payload.accessToken);
        sessionStorage.setItem('refreshToken', action.payload.refreshToken);
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update Profile
      .addCase(updateProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.user = { ...state.user, ...action.payload };
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { logout, clearError, setToken } = authSlice.actions;
export default authSlice.reducer; 