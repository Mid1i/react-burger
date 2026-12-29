import { createAsyncThunk } from '@reduxjs/toolkit';

import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  getUser,
  login,
  logout,
  register,
  saveTokens,
  updateUser,
} from '@utils/api';

import type { TLogin, TRegistration, TUser } from '@utils/types';

export const checkAuth = createAsyncThunk(
  'auth/check',
  async (): Promise<TUser | null> => {
    if (!getAccessToken() && !getRefreshToken()) return null;

    try {
      return await getUser();
    } catch {
      clearTokens();
      return null;
    }
  }
);

export const registerUser = createAsyncThunk(
  'auth/register',
  async (data: TRegistration) => {
    const response = await register(data);
    saveTokens(response);
    return response.user;
  }
);

export const loginUser = createAsyncThunk('auth/login', async (data: TLogin) => {
  const response = await login(data);
  saveTokens(response);
  return response.user;
});

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  await logout();
  clearTokens();
});

export const saveUser = createAsyncThunk('auth/save', (data: TRegistration) =>
  updateUser(data)
);
