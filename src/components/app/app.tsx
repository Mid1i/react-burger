import { Preloader } from '@krgaa/react-developer-burger-ui-components';
import { useCallback, useEffect } from 'react';

import { AppHeader } from '@components/app-header/app-header';
import { BurgerConstructor } from '@components/burger-constructor/burger-constructor';
import { BurgerIngredients } from '@components/burger-ingredients/burger-ingredients';
import { IngredientDetails } from '@components/ingredient-details/ingredient-details';
import { Modal } from '@components/modal/modal';
import { useAppDispatch, useAppSelector } from '@services/hooks';
import {
  clearSelectedIngredient,
  selectViewedIngredient,
} from '@services/ingredient-details/ingredient-details-slice';
import { fetchIngredients } from '@services/ingredients/ingredients-actions';
import {
  selectIngredientsError,
  selectIngredientsStatus,
} from '@services/ingredients/ingredients-slice';

import styles from './app.module.css';

export const App = (): React.JSX.Element => {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectIngredientsStatus);
  const error = useAppSelector(selectIngredientsError);
  const selectedIngredient = useAppSelector(selectViewedIngredient);

  useEffect(() => {
    const request = dispatch(fetchIngredients());

    return (): void => {
      request.abort();
    };
  }, [dispatch]);

  const closeIngredientDetails = useCallback((): void => {
    dispatch(clearSelectedIngredient());
  }, [dispatch]);

  return (
    <div className={styles.app}>
      <AppHeader />
      <main className={styles.main}>
        <h1 className="text text_type_main-large mt-10 mb-5">Соберите бургер</h1>
        {error ? (
          <p className={`${styles.status} text text_type_main-default`} role="alert">
            {error}
          </p>
        ) : status === 'succeeded' ? (
          <div className={styles.columns}>
            <BurgerIngredients />
            <BurgerConstructor />
          </div>
        ) : (
          <div
            className={styles.status}
            role="status"
            aria-label="Загрузка ингредиентов"
          >
            <Preloader />
          </div>
        )}
      </main>
      {selectedIngredient && (
        <Modal title="Детали ингредиента" onClose={closeIngredientDetails}>
          <IngredientDetails ingredient={selectedIngredient} />
        </Modal>
      )}
    </div>
  );
};

export default App;
