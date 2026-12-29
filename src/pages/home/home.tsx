import { Preloader } from '@krgaa/react-developer-burger-ui-components';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';

import { BurgerConstructor } from '@components/burger-constructor/burger-constructor';
import { BurgerIngredients } from '@components/burger-ingredients/burger-ingredients';
import { useAppSelector } from '@services/hooks';
import {
  selectIngredientsError,
  selectIngredientsStatus,
} from '@services/ingredients/ingredients-slice';

import styles from './home.module.css';

export const Home = (): React.JSX.Element => {
  const status = useAppSelector(selectIngredientsStatus);
  const error = useAppSelector(selectIngredientsError);

  return (
    <main className={styles.main}>
      <h1 className="text text_type_main-large mt-10 mb-5">Соберите бургер</h1>
      {error ? (
        <p className={`${styles.status} text text_type_main-default`} role="alert">
          {error}
        </p>
      ) : status === 'succeeded' ? (
        <DndProvider backend={HTML5Backend}>
          <div className={styles.columns}>
            <BurgerIngredients />
            <BurgerConstructor />
          </div>
        </DndProvider>
      ) : (
        <div className={styles.status} role="status" aria-label="Загрузка ингредиентов">
          <Preloader />
        </div>
      )}
    </main>
  );
};
