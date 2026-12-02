import { createAsyncThunk } from '@reduxjs/toolkit';

import { getIngredients } from '@utils/api';

import type { TIngredient } from '@utils/types';

export const fetchIngredients = createAsyncThunk<
  TIngredient[],
  void,
  { rejectValue: string }
>('ingredients/fetch', (_, { rejectWithValue, signal }) =>
  getIngredients(signal).catch(() =>
    rejectWithValue('Не удалось загрузить ингредиенты. Попробуйте обновить страницу.')
  )
);
