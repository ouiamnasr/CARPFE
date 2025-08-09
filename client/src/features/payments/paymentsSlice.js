import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const createPaymentIntent = createAsyncThunk(
  'payments/createPaymentIntent',
  async (reservationId, { rejectWithValue }) => {
    try {
      const response = await api.post(`/payments/create-payment-intent/${reservationId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const confirmPayment = createAsyncThunk(
  'payments/confirmPayment',
  async ({ reservationId, paymentIntentId }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/payments/confirm/${reservationId}`, {
        paymentIntentId,
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

const initialState = {
  clientSecret: null,
  loading: false,
  error: null,
  paymentStatus: null,
};

const paymentsSlice = createSlice({
  name: 'payments',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearPaymentStatus: (state) => {
      state.paymentStatus = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Create payment intent
      .addCase(createPaymentIntent.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createPaymentIntent.fulfilled, (state, action) => {
        state.loading = false;
        state.clientSecret = action.payload.clientSecret;
      })
      .addCase(createPaymentIntent.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Failed to create payment intent';
      })
      // Confirm payment
      .addCase(confirmPayment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(confirmPayment.fulfilled, (state, action) => {
        state.loading = false;
        state.paymentStatus = 'succeeded';
      })
      .addCase(confirmPayment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'Payment failed';
        state.paymentStatus = 'failed';
      });
  },
});

export const { clearError, clearPaymentStatus } = paymentsSlice.actions;
export default paymentsSlice.reducer; 