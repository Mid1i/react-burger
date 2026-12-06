import { createSlice } from '@reduxjs/toolkit';

import { fetchIngredients } from './ingredients-actions';

import type { TIngredient } from '@utils/types';

type TIngredientsState = {
  items: TIngredient[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  requestId: string | null;
};

const initialState: TIngredientsState = {
  items: [],
  status: 'idle',
  error: null,
  requestId: null,
};

export const ingredientsSlice = createSlice({
  name: 'ingredients',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchIngredients.pending, (state, { meta }) => {
        state.status = 'loading';
        state.error = null;
        state.requestId = meta.requestId;
      })
      .addCase(fetchIngredients.fulfilled, (state, { meta, payload }) => {
        if (state.requestId !== meta.requestId) return;

        state.items = payload;
        state.status = 'succeeded';
        state.requestId = null;
      })
      .addCase(fetchIngredients.rejected, (state, { meta, payload }) => {
        if (state.requestId !== meta.requestId) return;

        state.status = meta.aborted ? 'idle' : 'failed';
        state.error = payload ?? null;
        state.requestId = null;
      });
  },
  selectors: {
    selectIngredients: (state): TIngredient[] => state.items,
    selectIngredientsStatus: (state): TIngredientsState['status'] => state.status,
    selectIngredientsError: (state): string | null => state.error,
  },
});

export const { selectIngredients, selectIngredientsStatus, selectIngredientsError } =
  ingredientsSlice.selectors;
