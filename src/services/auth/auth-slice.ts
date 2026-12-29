import { createSlice } from '@reduxjs/toolkit';

import {
  checkAuth,
  loginUser,
  logoutUser,
  registerUser,
  saveUser,
} from '@services/auth/auth-actions';

import type { TUser } from '@utils/types';

type TAuthState = {
  user: TUser | null;
  checked: boolean;
};

const initialState: TAuthState = { user: null, checked: false };

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(checkAuth.fulfilled, (state, { payload }) => {
        state.user = payload;
        state.checked = true;
      })
      .addCase(checkAuth.rejected, (state) => {
        state.checked = true;
      })
      .addCase(loginUser.fulfilled, (state, { payload }) => {
        state.user = payload;
      })
      .addCase(registerUser.fulfilled, (state, { payload }) => {
        state.user = payload;
      })
      .addCase(saveUser.fulfilled, (state, { payload }) => {
        if (state.user) state.user = payload;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
      });
  },
  selectors: {
    selectUser: (state): TUser | null => state.user,
    selectAuthChecked: (state): boolean => state.checked,
  },
});

export const { selectUser, selectAuthChecked } = authSlice.selectors;
