import { API_BASE_URL } from '@utils/constants';

import type { TIngredient, TOrder } from '@utils/types';

const checkResponse = async <T>(response: Response): Promise<T> => {
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  const result = (await response.json()) as (T & { success?: boolean }) | null;
  if (result?.success !== true) {
    throw new Error('The API reported an unsuccessful request');
  }

  return result;
};

type TIngredientsResponse = {
  data: TIngredient[];
};

export const getIngredients = async (signal?: AbortSignal): Promise<TIngredient[]> => {
  const response = await fetch(`${API_BASE_URL}/ingredients`, { signal });
  const result = await checkResponse<TIngredientsResponse>(response);

  if (!Array.isArray(result.data)) {
    throw new Error('The API did not return ingredients');
  }

  return result.data;
};

type TOrderResponse = {
  order?: TOrder;
};

export const postOrder = async (
  ingredients: string[],
  signal?: AbortSignal
): Promise<TOrder> => {
  const response = await fetch(`${API_BASE_URL}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ingredients }),
    signal,
  });

  const { order } = await checkResponse<TOrderResponse>(response);
  if (!order || !Number.isInteger(order.number)) {
    throw new Error('The API did not return an order number');
  }

  return order;
};
