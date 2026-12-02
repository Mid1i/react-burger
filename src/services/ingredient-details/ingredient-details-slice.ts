import { createSlice } from '@reduxjs/toolkit';

import type { PayloadAction } from '@reduxjs/toolkit';
import type { TIngredient } from '@utils/types';

const initialState: { ingredient: TIngredient | null } = { ingredient: null };

export const ingredientDetailsSlice = createSlice({
  name: 'ingredientDetails',
  initialState,
  reducers: {
    selectIngredient(state, { payload }: PayloadAction<TIngredient>) {
      state.ingredient = payload;
    },
    clearSelectedIngredient(state) {
      state.ingredient = null;
    },
  },
  selectors: {
    selectViewedIngredient: (state): TIngredient | null => state.ingredient,
  },
});

export const { selectIngredient, clearSelectedIngredient } =
  ingredientDetailsSlice.actions;

export const { selectViewedIngredient } = ingredientDetailsSlice.selectors;
