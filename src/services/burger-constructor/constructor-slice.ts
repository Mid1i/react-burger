import { createSelector, createSlice, nanoid } from '@reduxjs/toolkit';

import type { PayloadAction } from '@reduxjs/toolkit';
import type { TIngredient } from '@utils/types';

export type TConstructorIngredient = TIngredient & { key: string };

type TConstructorState = {
  bun: TIngredient | null;
  ingredients: TConstructorIngredient[];
};

const initialState: TConstructorState = { bun: null, ingredients: [] };

const selectBun = (state: TConstructorState): TIngredient | null => state.bun;
const selectFillings = (state: TConstructorState): TConstructorIngredient[] =>
  state.ingredients;

export const constructorSlice = createSlice({
  name: 'burgerConstructor',
  initialState,
  reducers: {
    clearConstructor: () => initialState,
    addIngredient: {
      prepare(ingredient: TIngredient): { payload: TConstructorIngredient } {
        return { payload: { ...ingredient, key: nanoid() } };
      },
      reducer(state, { payload }: PayloadAction<TConstructorIngredient>) {
        if (payload.type === 'bun') {
          state.bun = payload;
        } else {
          state.ingredients.push(payload);
        }
      },
    },
    removeIngredient(state, { payload }: PayloadAction<string>) {
      state.ingredients = state.ingredients.filter(({ key }) => key !== payload);
    },
    moveIngredient(
      state,
      { payload }: PayloadAction<{ fromKey: string; toKey: string }>
    ) {
      const from = state.ingredients.findIndex(({ key }) => key === payload.fromKey);
      const to = state.ingredients.findIndex(({ key }) => key === payload.toKey);
      if (from < 0 || to < 0 || from === to) return;

      const [ingredient] = state.ingredients.splice(from, 1);
      state.ingredients.splice(to, 0, ingredient);
    },
  },
  selectors: {
    selectBurgerConstructor: (state): TConstructorState => state,
    selectIngredientCounts: createSelector(
      [selectBun, selectFillings],
      (bun, fillings) => {
        const counts: Record<string, number> = {};
        if (bun) counts[bun._id] = 2;

        for (const { _id } of fillings) {
          counts[_id] = (counts[_id] ?? 0) + 1;
        }
        return counts;
      }
    ),
    selectBurgerTotal: createSelector([selectBun, selectFillings], (bun, fillings) =>
      fillings.reduce((total, { price }) => total + price, (bun?.price ?? 0) * 2)
    ),
  },
});

export const { addIngredient, clearConstructor, removeIngredient, moveIngredient } =
  constructorSlice.actions;

export const { selectBurgerConstructor, selectIngredientCounts, selectBurgerTotal } =
  constructorSlice.selectors;
