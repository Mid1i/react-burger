import { API_BASE_URL } from '@utils/constants';

import type {
  TIngredient,
  TLogin,
  TOrder,
  TRegistration,
  TTokens,
  TUser,
} from '@utils/types';

class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const checkResponse = async <T>(response: Response): Promise<T> => {
  const result = (await response.json().catch(() => null)) as
    | (T & { success?: boolean; message?: string })
    | null;
  if (!response.ok || result?.success !== true) {
    throw new ApiError(
      response.status,
      result?.message ?? `Request failed: ${response.status}`
    );
  }
  return result;
};

const request = async <T>(path: string, options?: RequestInit): Promise<T> =>
  checkResponse<T>(await fetch(`${API_BASE_URL}${path}`, options));

const jsonOptions = (method: 'POST' | 'PATCH', body: object): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

export const getAccessToken = (): string | null => localStorage.getItem('accessToken');
export const getRefreshToken = (): string | null => localStorage.getItem('refreshToken');

let sessionVersion = 0;
let refreshRequest: Promise<TTokens> | null = null;

export const clearTokens = (): void => {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  sessionVersion += 1;
  refreshRequest = null;
};

const writeTokens = ({ accessToken, refreshToken }: TTokens): void => {
  if (
    typeof accessToken !== 'string' ||
    !accessToken ||
    typeof refreshToken !== 'string' ||
    !refreshToken
  ) {
    throw new Error('The API did not return authorization tokens');
  }
  localStorage.setItem('accessToken', accessToken);
  localStorage.setItem('refreshToken', refreshToken);
};

export const saveTokens = (tokens: TTokens): void => {
  writeTokens(tokens);
  sessionVersion += 1;
  refreshRequest = null;
};

const refreshTokens = (): Promise<TTokens> => {
  if (refreshRequest) return refreshRequest;
  const token = getRefreshToken();
  if (!token) return Promise.reject(new Error('Missing refresh token'));
  const version = sessionVersion;

  const pendingRequest = request<TTokens>('/auth/token', jsonOptions('POST', { token }))
    .then((tokens) => {
      if (sessionVersion !== version || getRefreshToken() !== token) {
        throw new Error('Authorization session changed');
      }
      writeTokens(tokens);
      return tokens;
    })
    .finally(() => {
      if (refreshRequest === pendingRequest) refreshRequest = null;
    });
  refreshRequest = pendingRequest;
  return refreshRequest;
};

const fetchWithAuth = async <T>(path: string, options: RequestInit = {}): Promise<T> => {
  const accessToken = getAccessToken();
  const refreshToken = getRefreshToken();
  const version = sessionVersion;
  const send = (token: string | null): Promise<T> => {
    if (version !== sessionVersion) {
      return Promise.reject(new Error('Authorization session changed'));
    }
    const headers = new Headers(options.headers);
    if (token) headers.set('authorization', token);
    return request<T>(path, { ...options, headers });
  };

  if (!accessToken && refreshToken) {
    return send((await refreshTokens()).accessToken);
  }

  try {
    return await send(accessToken);
  } catch (error) {
    if (
      !(error instanceof ApiError) ||
      ![401, 403].includes(error.status) ||
      !refreshToken ||
      !getRefreshToken() ||
      version !== sessionVersion
    ) {
      throw error;
    }
    const currentAccessToken = getAccessToken();
    const token =
      currentAccessToken && currentAccessToken !== accessToken
        ? currentAccessToken
        : (await refreshTokens()).accessToken;
    return send(token);
  }
};

export const getIngredients = async (signal?: AbortSignal): Promise<TIngredient[]> => {
  const { data } = await request<{ data: TIngredient[] }>('/ingredients', { signal });
  if (!Array.isArray(data)) throw new Error('The API did not return ingredients');
  return data;
};

export const postOrder = async (
  ingredients: string[],
  signal?: AbortSignal
): Promise<TOrder> => {
  const { order } = await fetchWithAuth<{ order?: TOrder }>('/orders', {
    ...jsonOptions('POST', { ingredients }),
    signal,
  });
  if (!order || !Number.isInteger(order.number)) {
    throw new Error('The API did not return an order number');
  }
  return order;
};

type TAuthResponse = TTokens & { user: TUser };

export const register = (data: TRegistration): Promise<TAuthResponse> =>
  request<TAuthResponse>('/auth/register', jsonOptions('POST', data));

export const login = (data: TLogin): Promise<TAuthResponse> =>
  request<TAuthResponse>('/auth/login', jsonOptions('POST', data));

export const logout = (): Promise<{ message: string }> =>
  request('/auth/logout', jsonOptions('POST', { token: getRefreshToken() }));

export const getUser = async (): Promise<TUser> =>
  (await fetchWithAuth<{ user: TUser }>('/auth/user')).user;

export const updateUser = async (data: TRegistration): Promise<TUser> =>
  (await fetchWithAuth<{ user: TUser }>('/auth/user', jsonOptions('PATCH', data))).user;

export const requestPasswordReset = (email: string): Promise<{ message: string }> =>
  request('/password-reset', jsonOptions('POST', { email }));

export const resetPassword = (
  password: string,
  token: string
): Promise<{ message: string }> =>
  request('/password-reset/reset', jsonOptions('POST', { password, token }));

export const renewAccessToken = async (): Promise<string> =>
  (await refreshTokens()).accessToken;

export const getOrderByNumber = (
  number: number,
  signal: AbortSignal
): Promise<{ orders: unknown[] }> =>
  request<{ orders: unknown[] }>(`/orders/${number}`, { signal });
