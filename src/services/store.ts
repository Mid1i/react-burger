import { combineSlices, configureStore } from '@reduxjs/toolkit';

import { constructorSlice } from '@services/burger-constructor/constructor-slice';
import { ingredientDetailsSlice } from '@services/ingredient-details/ingredient-details-slice';
import { ingredientsSlice } from '@services/ingredients/ingredients-slice';
import { orderSlice } from '@services/order/order-slice';

const rootReducer = combineSlices(
  ingredientsSlice,
  constructorSlice,
  ingredientDetailsSlice,
  orderSlice
);

export const store = configureStore({
  reducer: rootReducer,
  devTools: import.meta.env.DEV,
});

export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = typeof store.dispatch;
