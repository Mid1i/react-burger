import {
  Button,
  ConstructorElement,
  CurrencyIcon,
  DragIcon,
} from '@krgaa/react-developer-burger-ui-components';
import { useCallback } from 'react';
import { useDrag, useDrop } from 'react-dnd';
import { useLocation, useNavigate } from 'react-router-dom';

import { Modal } from '@components/modal/modal';
import { OrderDetails } from '@components/order-details/order-details';
import { selectAuthChecked, selectUser } from '@services/auth/auth-slice';
import {
  addIngredient,
  clearConstructor,
  moveIngredient,
  removeIngredient,
  selectBurgerConstructor,
  selectBurgerTotal,
} from '@services/burger-constructor/constructor-slice';
import { useAppDispatch, useAppSelector } from '@services/hooks';
import { selectViewedIngredient } from '@services/ingredient-details/ingredient-details-slice';
import { createOrder } from '@services/order/order-actions';
import { clearOrder, selectOrderState } from '@services/order/order-slice';
import { CATALOG_INGREDIENT, CONSTRUCTOR_FILLING } from '@utils/constants';

import type { TConstructorIngredient } from '@services/burger-constructor/constructor-slice';
import type { TIngredient } from '@utils/types';

import styles from './burger-constructor.module.css';

type TFillingDragItem = { key: string };

const ConstructorFilling = ({
  ingredient,
}: {
  ingredient: TConstructorIngredient;
}): React.JSX.Element => {
  const dispatch = useAppDispatch();
  const { key } = ingredient;

  const [{ isDragging }, drag] = useDrag<
    TFillingDragItem,
    void,
    { isDragging: boolean }
  >(
    () => ({
      type: CONSTRUCTOR_FILLING,
      item: { key },
      collect: (monitor): { isDragging: boolean } => ({
        isDragging: monitor.isDragging(),
      }),
    }),
    [key]
  );

  const [{ isOver }, drop] = useDrop<TFillingDragItem, void, { isOver: boolean }>(
    () => ({
      accept: CONSTRUCTOR_FILLING,
      canDrop: (item): boolean => item.key !== key,
      drop: (item): void => {
        dispatch(moveIngredient({ fromKey: item.key, toKey: key }));
      },
      collect: (monitor): { isOver: boolean } => ({
        isOver: monitor.isOver() && monitor.canDrop(),
      }),
    }),
    [dispatch, key]
  );

  const connectRow = useCallback(
    (element: HTMLLIElement | null): void => {
      drag(drop(element));
    },
    [drag, drop]
  );

  return (
    <li
      ref={connectRow}
      className={`${styles.row} ${isDragging ? styles.dragging : ''} ${isOver ? styles.drop_target : ''}`}
    >
      <DragIcon type="primary" />
      <ConstructorElement
        extraClass={styles.element}
        text={ingredient.name}
        price={ingredient.price}
        thumbnail={ingredient.image}
        handleClose={() => {
          dispatch(removeIngredient(key));
        }}
      />
    </li>
  );
};

export const BurgerConstructor = (): React.JSX.Element => {
  const dispatch = useAppDispatch();

  const { bun, ingredients } = useAppSelector(selectBurgerConstructor);
  const user = useAppSelector(selectUser);
  const authChecked = useAppSelector(selectAuthChecked);
  const navigate = useNavigate();
  const location = useLocation();
  const { order, status, error } = useAppSelector(selectOrderState);
  const viewedIngredient = useAppSelector(selectViewedIngredient);

  const total = useAppSelector(selectBurgerTotal);

  const isOrdering = status === 'loading';

  const [{ isOver, draggedType }, drop] = useDrop<
    TIngredient,
    void,
    { isOver: boolean; draggedType: string | null }
  >(
    () => ({
      accept: CATALOG_INGREDIENT,
      drop: (ingredient): void => {
        dispatch(addIngredient(ingredient));
      },
      collect: (monitor): { isOver: boolean; draggedType: string | null } => ({
        isOver: monitor.isOver(),
        draggedType: monitor.canDrop() ? monitor.getItem().type : null,
      }),
    }),
    [dispatch]
  );

  const bunPlaceholderHighlight = draggedType === 'bun' ? styles.drop_target : '';
  const fillingPlaceholderHighlight =
    draggedType && draggedType !== 'bun' ? styles.drop_target : '';

  const connectStack = useCallback(
    (element: HTMLDivElement | null): void => {
      drop(element);
    },
    [drop]
  );

  const closeOrderDetails = useCallback((): void => {
    dispatch(clearConstructor());
    dispatch(clearOrder());
  }, [dispatch]);

  return (
    <section
      className={`${styles.burger_constructor} pb-10`}
      aria-label="Конструктор бургера"
    >
      <div
        ref={connectStack}
        className={`${styles.stack} pl-4 pr-4 ${isOver ? styles.drop_target : ''}`}
      >
        <div className={`${styles.locked} ml-8`}>
          {bun ? (
            <ConstructorElement
              extraClass={styles.element}
              type="top"
              isLocked
              text={`${bun.name} (верх)`}
              price={bun.price}
              thumbnail={bun.image}
            />
          ) : (
            <div
              className={`${styles.placeholder} ${styles.placeholder_top} ${bunPlaceholderHighlight} text text_type_main-default`}
            >
              Перетащите булку
            </div>
          )}
        </div>
        <ul
          className={`${styles.fillings} custom-scroll`}
          aria-label="Начинка бургера"
          tabIndex={0}
        >
          {ingredients.length === 0 && (
            <li
              className={`${styles.placeholder} ${fillingPlaceholderHighlight} ml-8 text text_type_main-default`}
            >
              Перетащите начинку
            </li>
          )}
          {ingredients.map((ingredient) => (
            <ConstructorFilling key={ingredient.key} ingredient={ingredient} />
          ))}
        </ul>
        <div className={`${styles.locked} ml-8`}>
          {bun ? (
            <ConstructorElement
              extraClass={styles.element}
              type="bottom"
              isLocked
              text={`${bun.name} (низ)`}
              price={bun.price}
              thumbnail={bun.image}
            />
          ) : (
            <div
              className={`${styles.placeholder} ${styles.placeholder_bottom} ${bunPlaceholderHighlight} text text_type_main-default`}
            >
              Перетащите булку
            </div>
          )}
        </div>
      </div>
      <div className={`${styles.checkout} mt-10 mr-4`}>
        <p
          className={`${styles.total} text text_type_digits-medium`}
          aria-label={`Стоимость заказа: ${total}`}
        >
          {total}
          <CurrencyIcon type="primary" />
        </p>
        <Button
          htmlType="button"
          type="primary"
          size="large"
          disabled={!bun || isOrdering || !authChecked}
          onClick={() => {
            if (!user) {
              void navigate('/login', { state: { from: location } });
              return;
            }
            void dispatch(createOrder());
          }}
        >
          {isOrdering ? 'Оформляем заказ…' : 'Оформить заказ'}
        </Button>
      </div>
      {error && (
        <p className="text text_type_main-default mt-4 mr-4" role="alert">
          {error}
        </p>
      )}
      {order && !viewedIngredient && (
        <Modal ariaLabel="Заказ оформлен" onClose={closeOrderDetails}>
          <OrderDetails number={order.number} />
        </Modal>
      )}
    </section>
  );
};
