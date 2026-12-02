import { createAsyncThunk } from '@reduxjs/toolkit';

import { selectBurgerConstructor } from '@services/burger-constructor/constructor-slice';
import { postOrder } from '@utils/api';

import type { RootState } from '@services/store';
import type { TOrder } from '@utils/types';

export const createOrder = createAsyncThunk<
  TOrder,
  void,
  { state: RootState; rejectValue: string }
>(
  'order/create',
  (_, { getState, rejectWithValue, signal }) => {
    const { bun, ingredients } = selectBurgerConstructor(getState());
    if (!bun) return rejectWithValue('Добавьте булку, чтобы оформить заказ.');

    const ingredientIds = [bun._id, ...ingredients.map(({ _id }) => _id), bun._id];
    return postOrder(ingredientIds, signal).catch(() =>
      rejectWithValue('Не удалось оформить заказ. Попробуйте ещё раз.')
    );
  },
  {
    condition: (_, { getState }) => {
      const state = getState();
      return (
        selectBurgerConstructor(state).bun !== null && state.order.status !== 'loading'
      );
    },
  }
);
