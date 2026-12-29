import { createSlice } from '@reduxjs/toolkit';

import { getAccessToken, renewAccessToken } from '@utils/api';
import { API_BASE_URL } from '@utils/constants';

import type { Middleware, PayloadAction } from '@reduxjs/toolkit';

export const labels = { created: 'Создан', pending: 'Готовится', done: 'Выполнен' };
export type TFeedOrder = {
  number: number;
  name: string;
  ingredients: string[];
  status: keyof typeof labels;
  createdAt: string;
};
export type TFeed = { orders: TFeedOrder[]; total: number; totalToday: number };

export function isOrder(value: unknown): value is TFeedOrder {
  if (!value || typeof value !== 'object') return false;
  const order = value as Partial<TFeedOrder>;
  return (
    Number.isSafeInteger(order.number) &&
    Number(order.number) > 0 &&
    typeof order.name === 'string' &&
    !!order.name.trim() &&
    !!order.status &&
    Object.hasOwn(labels, order.status) &&
    typeof order.createdAt === 'string' &&
    Number.isFinite(Date.parse(order.createdAt)) &&
    Array.isArray(order.ingredients) &&
    order.ingredients.length > 0 &&
    order.ingredients.every((id) => typeof id === 'string' && !!id.trim())
  );
}

const initialState: { data: TFeed | null; error: boolean } = {
  data: null,
  error: false,
};
const reducers = {
  connect: (): typeof initialState => initialState,
  disconnect: (): typeof initialState => initialState,
  received: (
    _: typeof initialState,
    action: PayloadAction<TFeed>
  ): typeof initialState => ({
    data: action.payload,
    error: false,
  }),
  failed: (state: typeof initialState): void => {
    state.error = true;
  },
};
export const feed = createSlice({ name: 'feed', initialState, reducers });
export const historyFeed = createSlice({ name: 'history', initialState, reducers });

type TStreamActions<T> = {
  connect: { match: (action: unknown) => boolean };
  disconnect: { match: (action: unknown) => boolean };
  received: (data: T) => PayloadAction<T>;
  failed: () => PayloadAction<undefined>;
};

function socketMiddleware<T>(
  actions: TStreamActions<T>,
  parse: (data: unknown) => T,
  personal: boolean
): Middleware {
  return ({ dispatch }) => {
    let socket: WebSocket | null = null;
    let timer: ReturnType<typeof setTimeout>;
    let generation = 0;
    const stop = (): void => {
      generation++;
      clearTimeout(timer);
      socket?.close();
      socket = null;
    };
    const open = (retried = false): void => {
      const url = new URL(personal ? '/orders' : '/orders/all', API_BASE_URL);
      url.protocol = 'wss:';
      const token = getAccessToken();
      if (personal)
        url.searchParams.set('token', token?.replace(/^Bearer\s+/i, '') ?? '');
      const current = new WebSocket(url);
      socket = current;
      current.onclose = (): void => {
        if (socket !== current) return;
        dispatch(actions.failed());
        timer = setTimeout(() => open(), 3000);
      };
      current.onmessage = ({ data }: MessageEvent<unknown>): void => {
        if (socket !== current) return;
        try {
          if (typeof data !== 'string') throw new Error('Invalid message');
          const payload: unknown = JSON.parse(data);
          if (
            personal &&
            payload &&
            typeof payload === 'object' &&
            'message' in payload &&
            typeof payload.message === 'string' &&
            /invalid or missing token|invalid or missing jwt|invalid or missing access token/i.test(
              payload.message
            )
          ) {
            stop();
            const attempt = generation;
            if (retried || !getAccessToken()) {
              dispatch(actions.failed());
              return;
            }
            void (token === getAccessToken() ? renewAccessToken() : Promise.resolve())
              .then(() => {
                if (generation === attempt) open(true);
              })
              .catch(() => {
                if (generation === attempt) dispatch(actions.failed());
              });
            return;
          }
          dispatch(actions.received(parse(payload)));
          retried = false;
        } catch {
          dispatch(actions.failed());
        }
      };
    };
    return (next) => (action) => {
      const result = next(action);
      if (actions.disconnect.match(action)) stop();
      if (actions.connect.match(action)) {
        stop();
        open();
      }
      return result;
    };
  };
}

function parseFeed(payload: unknown): TFeed {
  const data = payload as Partial<TFeed> & { success?: boolean };
  if (
    data.success !== true ||
    !Array.isArray(data.orders) ||
    typeof data.total !== 'number' ||
    typeof data.totalToday !== 'number'
  )
    throw new Error('Invalid feed');
  return {
    orders: data.orders.filter(isOrder),
    total: data.total,
    totalToday: data.totalToday,
  };
}
export const publicSocket = socketMiddleware(feed.actions, parseFeed, false);
export const personalSocket = socketMiddleware(historyFeed.actions, parseFeed, true);
