import { combineSlices, configureStore } from '@reduxjs/toolkit';

import { authSlice } from '@services/auth/auth-slice';
import { constructorSlice } from '@services/burger-constructor/constructor-slice';
import { ingredientDetailsSlice } from '@services/ingredient-details/ingredient-details-slice';
import { ingredientsSlice } from '@services/ingredients/ingredients-slice';
import { orderSlice } from '@services/order/order-slice';

import { feed, historyFeed, publicSocket, personalSocket } from './feed/feed';

const rootReducer = combineSlices(
  ingredientsSlice,
  constructorSlice,
  ingredientDetailsSlice,
  orderSlice,
  authSlice,
  feed,
  historyFeed
);

export const store = configureStore({
  reducer: rootReducer,
  middleware: (defaults) => defaults().concat(publicSocket, personalSocket),
  devTools: import.meta.env.DEV,
});

export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = typeof store.dispatch;
