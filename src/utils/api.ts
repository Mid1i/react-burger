import { API_BASE_URL } from '@utils/constants';

import type { TIngredient, TOrder } from '@utils/types';

type TIngredientsResponse = {
  success: boolean;
  data: TIngredient[];
};

export const getIngredients = async (signal?: AbortSignal): Promise<TIngredient[]> => {
  const response = await fetch(`${API_BASE_URL}/ingredients`, { signal });

  if (!response.ok) {
    throw new Error(`Failed to load ingredients: ${response.status}`);
  }

  const result = (await response.json()) as TIngredientsResponse;

  if (!result.success || !Array.isArray(result.data)) {
    throw new Error('The API did not return ingredients');
  }

  return result.data;
};

type TOrderResponse = {
  success?: boolean;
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

  if (!response.ok) {
    throw new Error(`Failed to place order: ${response.status}`);
  }

  const result = (await response.json()) as TOrderResponse;
  const order = result?.order;
  if (!result?.success || !order || !Number.isInteger(order.number)) {
    throw new Error('The API did not return an order number');
  }

  return order;
};
