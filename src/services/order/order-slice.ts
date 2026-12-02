import { createSlice } from '@reduxjs/toolkit';

import { createOrder } from './order-actions';

import type { TOrder } from '@utils/types';

type TOrderState = {
  order: TOrder | null;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
};

const initialState: TOrderState = { order: null, status: 'idle', error: null };

export const orderSlice = createSlice({
  name: 'order',
  initialState,
  reducers: {
    clearOrder: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(createOrder.pending, (state) => {
        state.order = null;
        state.status = 'loading';
        state.error = null;
      })
      .addCase(createOrder.fulfilled, (state, { payload }) => {
        state.order = payload;
        state.status = 'succeeded';
      })
      .addCase(createOrder.rejected, (state, { payload }) => {
        state.status = 'failed';
        state.error = payload ?? null;
      });
  },
  selectors: {
    selectOrderState: (state): TOrderState => state,
  },
});

export const { clearOrder } = orderSlice.actions;
export const { selectOrderState } = orderSlice.selectors;
