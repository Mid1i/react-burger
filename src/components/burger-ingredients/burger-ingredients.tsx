import { Counter, CurrencyIcon, Tab } from '@krgaa/react-developer-burger-ui-components';
import { useCallback, useMemo, useRef, useState } from 'react';
import { useDrag } from 'react-dnd';
import { useLocation, useNavigate } from 'react-router-dom';

import { selectIngredientCounts } from '@services/burger-constructor/constructor-slice';
import { useAppDispatch, useAppSelector } from '@services/hooks';
import { selectIngredient } from '@services/ingredient-details/ingredient-details-slice';
import { selectIngredients } from '@services/ingredients/ingredients-slice';
import { CATALOG_INGREDIENT } from '@utils/constants';

import type { TIngredient } from '@utils/types';

import styles from './burger-ingredients.module.css';

const categories = [
  { type: 'bun', title: 'Булки' },
  { type: 'sauce', title: 'Соусы' },
  { type: 'main', title: 'Начинки' },
];

const IngredientCard = ({
  ingredient,
}: {
  ingredient: TIngredient;
}): React.JSX.Element => {
  const dispatch = useAppDispatch();
  const location = useLocation();
  const navigate = useNavigate();
  const count = useAppSelector(
    (state) => selectIngredientCounts(state)[ingredient._id] ?? 0
  );
  const [, drag] = useDrag(
    () => ({ type: CATALOG_INGREDIENT, item: ingredient }),
    [ingredient]
  );

  const connectCard = useCallback(
    (element: HTMLButtonElement | null): void => {
      drag(element);
    },
    [drag]
  );

  return (
    <button
      ref={connectCard}
      type="button"
      className={styles.card}
      aria-label={`Подробнее: ${ingredient.name}`}
      onClick={() => {
        dispatch(selectIngredient(ingredient));
        void navigate(`/ingredients/${ingredient._id}`, {
          state: { background: location },
        });
      }}
    >
      {count > 0 && <Counter count={count} size="default" />}
      <img
        className={styles.image}
        src={ingredient.image}
        alt={ingredient.name}
        width={240}
        height={120}
        draggable={false}
      />
      <span className={`${styles.price} text text_type_digits-default mt-2 mb-2`}>
        {ingredient.price}
        <CurrencyIcon type="primary" />
      </span>
      <span className="text text_type_main-default">{ingredient.name}</span>
    </button>
  );
};

export const BurgerIngredients = (): React.JSX.Element => {
  const ingredients = useAppSelector(selectIngredients);
  const [activeTab, setActiveTab] = useState('bun');
  const scrollRef = useRef<HTMLDivElement>(null);
  const headingRefs = useRef<Record<string, HTMLHeadingElement | null>>({});

  const ingredientGroups = useMemo(
    () =>
      categories.map((category) => ({
        ...category,
        items: ingredients.filter((ingredient) => ingredient.type === category.type),
      })),
    [ingredients]
  );

  const selectCategory = useCallback((type: string): void => {
    const container = scrollRef.current;
    const heading = headingRefs.current[type];

    if (container && heading) {
      container.scrollTo({
        top:
          heading.getBoundingClientRect().top -
          container.getBoundingClientRect().top +
          container.scrollTop,
        behavior: 'smooth',
      });
    }
  }, []);

  const updateActiveTab = useCallback((): void => {
    const container = scrollRef.current;
    if (!container) return;

    const top = container.getBoundingClientRect().top;
    let closestType = categories[0].type;
    let closestDistance = Infinity;

    for (const { type } of categories) {
      const heading = headingRefs.current[type];
      if (!heading) continue;

      const distance = Math.abs(heading.getBoundingClientRect().top - top);
      if (distance < closestDistance) {
        closestType = type;
        closestDistance = distance;
      }
    }
    setActiveTab(closestType);
  }, []);

  return (
    <section className={styles.burger_ingredients} aria-label="Ингредиенты">
      <nav aria-label="Категории ингредиентов">
        <ul className={styles.menu}>
          {categories.map(({ type, title }) => (
            <li key={type}>
              <Tab value={type} active={activeTab === type} onClick={selectCategory}>
                {title}
              </Tab>
            </li>
          ))}
        </ul>
      </nav>
      <div
        ref={scrollRef}
        className={`${styles.ingredients} custom-scroll mt-10`}
        onScroll={updateActiveTab}
        tabIndex={0}
        aria-label="Список ингредиентов"
      >
        {ingredientGroups.map(({ type, title, items }) => (
          <section key={type} aria-labelledby={`category-${type}`} className="mb-10">
            <h2
              ref={(element) => {
                headingRefs.current[type] = element;
              }}
              id={`category-${type}`}
              className="text text_type_main-medium mb-6"
            >
              {title}
            </h2>
            <ul className={`${styles.cards} pl-4 pr-4`}>
              {items.map((ingredient) => (
                <li key={ingredient._id}>
                  <IngredientCard ingredient={ingredient} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  );
};
