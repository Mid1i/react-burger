import { CurrencyIcon, Preloader } from '@krgaa/react-developer-burger-ui-components';
import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useParams } from 'react-router-dom';

import { Modal } from '@components/modal/modal';
import { feed, historyFeed, isOrder, labels } from '@services/feed/feed';
import { useAppDispatch, useAppSelector } from '@services/hooks';
import {
  selectIngredients,
  selectIngredientsStatus,
} from '@services/ingredients/ingredients-slice';
import { getOrderByNumber } from '@utils/api';

import type { TFeed, TFeedOrder } from '@services/feed/feed';
import type { TIngredient } from '@utils/types';

import styles from './feed.module.css';

type TScope = { personal?: boolean };
const heading = 'text text_type_main-medium';
const digits = 'text text_type_digits-default';
const muted = 'text text_type_main-default text_color_inactive';

export function OrderStream({ personal = false }: TScope): React.JSX.Element {
  const dispatch = useAppDispatch();
  useEffect(() => {
    const actions = personal ? historyFeed.actions : feed.actions;
    dispatch(actions.connect());
    return (): void => {
      dispatch(actions.disconnect());
    };
  }, [dispatch, personal]);
  return <Outlet />;
}

function useOrders(personal: boolean): {
  orders: TFeedOrder[];
  catalog: Map<string, TIngredient>;
  data: TFeed | null;
  error: boolean;
  ready: boolean;
} {
  const stream = useAppSelector((state) => (personal ? state.history : state.feed));
  const ingredients = useAppSelector(selectIngredients);
  const status = useAppSelector(selectIngredientsStatus);
  const catalog = new Map(ingredients.map((item) => [item._id, item]));
  const orders =
    stream.data?.orders.filter((order) =>
      order.ingredients.every((id) => catalog.has(id))
    ) ?? [];
  return {
    orders,
    catalog,
    data: stream.data,
    error: stream.error || status === 'failed',
    ready: !!stream.data && status === 'succeeded',
  };
}

function summarize(
  order: TFeedOrder,
  catalog: Map<string, TIngredient>
): { counts: Map<TIngredient, number>; items: TIngredient[]; total: number } | null {
  const counts = new Map<TIngredient, number>();
  const items: TIngredient[] = [];
  let total = 0;
  for (const id of order.ingredients) {
    const item = catalog.get(id);
    if (!item) return null;
    items.push(item);
    counts.set(item, (counts.get(item) ?? 0) + 1);
    total += item.price;
  }
  return { items, counts, total };
}

function OrderDate({ date }: { date: string }): React.JSX.Element {
  const today = new Date();
  const created = new Date(date);
  const days =
    (Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) -
      Date.UTC(created.getFullYear(), created.getMonth(), created.getDate())) /
    86400000;
  const day =
    days === 0 ? 'Сегодня' : days === 1 ? 'Вчера' : created.toLocaleDateString('ru-RU');
  return (
    <time className={muted} dateTime={date}>
      {day},{' '}
      {created.toLocaleTimeString('ru-RU', {
        hour: '2-digit',
        minute: '2-digit',
        timeZoneName: 'short',
      })}
    </time>
  );
}

function Price({ value }: { value: number }): React.JSX.Element {
  return (
    <span className={digits + ' ' + styles.price}>
      {value}
      <CurrencyIcon type="primary" />
    </span>
  );
}

function Status({ status }: { status: TFeedOrder['status'] }): React.JSX.Element {
  return <p className={status === 'done' ? styles.done : undefined}>{labels[status]}</p>;
}

function Stats({ data }: { data: TFeed }): React.JSX.Element {
  return (
    <section className={styles.stats}>
      <div className={styles.board}>
        {['Готовы:', 'В работе:'].map((title, index) => (
          <div key={title}>
            <h2 className={heading + ' mb-6'}>{title}</h2>
            <div className={styles.numbers + ' ' + digits}>
              {data.orders
                .filter((order) =>
                  index ? order.status !== 'done' : order.status === 'done'
                )
                .slice(0, 20)
                .map((order) => (
                  <span className={index ? undefined : styles.done} key={order.number}>
                    {order.number}
                  </span>
                ))}
            </div>
          </div>
        ))}
      </div>
      <div>
        <h2 className={heading}>Выполнено за все время:</h2>
        <p className="text text_type_digits-large">{data.total}</p>
      </div>
      <div>
        <h2 className={heading}>Выполнено за сегодня:</h2>
        <p className="text text_type_digits-large">{data.totalToday}</p>
      </div>
    </section>
  );
}

export function FeedPage({ personal = false }: TScope): React.JSX.Element {
  const location = useLocation();
  const { orders, catalog, data, ready, error } = useOrders(personal);
  const list = (
    <section className={styles.list + ' custom-scroll'}>
      {error && <p role="alert">Не удалось загрузить заказы</p>}
      {!ready && !error && <Preloader />}
      {ready && !orders.length && <p>Заказов пока нет</p>}
      {orders.map((order) => {
        const summary = summarize(order, catalog);
        if (!summary) return null;
        const { items, total } = summary;
        return (
          <Link
            key={order.number}
            to={String(order.number)}
            state={{ background: location }}
            className={styles.card}
          >
            <div className={styles.row}>
              <span className={digits}>#{order.number}</span>
              <OrderDate date={order.createdAt} />
            </div>
            <div>
              <h2 className={heading}>{order.name}</h2>
              {personal && <Status status={order.status} />}
            </div>
            <div className={styles.row}>
              <div className={styles.stack}>
                {items.slice(0, 6).map((item, index) => (
                  <span
                    className={styles.icon}
                    style={{ zIndex: 6 - index }}
                    key={index}
                  >
                    <img src={item.image_mobile} alt={item.name} />
                    {index === 5 && items.length > 6 && <span>+{items.length - 6}</span>}
                  </span>
                ))}
              </div>
              <Price value={total} />
            </div>
          </Link>
        );
      })}
    </section>
  );
  if (personal) return list;
  return (
    <main className={styles.page}>
      <h1 className="text text_type_main-large mb-5">Лента заказов</h1>
      <div className={styles.columns}>
        {list}
        {data && <Stats data={{ ...data, orders }} />}
      </div>
    </main>
  );
}

function useOrder(number: number, personal: boolean): React.JSX.Element {
  const { orders, data, catalog, error, ready } = useOrders(personal);
  const live = orders.find((item) => item.number === number);
  const [result, setResult] = useState<TFeedOrder | null>();
  const missing = !!data && !data.orders.some((item) => item.number === number);
  useEffect(() => {
    setResult(undefined);
    if (!missing || !Number.isSafeInteger(number) || number <= 0) return;
    const controller = new AbortController();
    void getOrderByNumber(number, controller.signal)
      .then(({ orders }) => {
        if (!controller.signal.aborted)
          setResult(
            orders.filter(isOrder).find((item) => item.number === number) ?? null
          );
      })
      .catch(() => {
        if (!controller.signal.aborted) setResult(null);
      });
    return (): void => controller.abort();
  }, [missing, number]);
  const order = live ?? (result?.number === number ? result : null);
  const summary = order && summarize(order, catalog);
  if (order && summary)
    return (
      <article>
        <h2 className={heading + ' mt-10 mb-2'}>{order.name}</h2>
        <Status status={order.status} />
        <h3 className={heading + ' mt-15 mb-6'}>Состав:</h3>
        <div className={styles.items + ' custom-scroll'}>
          {Array.from(summary.counts, ([item, count]) => (
            <div key={item._id} className={styles.row}>
              <span className={styles.icon}>
                <img src={item.image_mobile} alt="" />
              </span>
              <span className={styles.name}>{item.name}</span>
              <span className={digits}>{count} x</span>
              <Price value={item.price} />
            </div>
          ))}
        </div>
        <div className={styles.row + ' mt-10'}>
          <OrderDate date={order.createdAt} />
          <Price value={summary.total} />
        </div>
      </article>
    );
  if (error && !ready) return <p role="alert">Не удалось загрузить заказ</p>;
  if (
    !Number.isSafeInteger(number) ||
    number <= 0 ||
    (ready && (!missing || result === null || order))
  )
    return <p>Заказ не найден</p>;
  return <Preloader />;
}

export function OrderDetailsPage({
  personal = false,
  onClose,
}: TScope & { onClose?: () => void }): React.JSX.Element {
  const { id } = useParams();
  const content = useOrder(Number(id), personal);
  if (onClose)
    return (
      <Modal onClose={onClose} title={'#' + id}>
        {content}
      </Modal>
    );
  return (
    <main className={styles.details}>
      <h1 className={digits}>#{id}</h1>
      {content}
    </main>
  );
}
