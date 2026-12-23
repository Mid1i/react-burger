import { Preloader } from '@krgaa/react-developer-burger-ui-components';
import { useEffect } from 'react';
import { useParams } from 'react-router-dom';

import { IngredientDetails } from '@components/ingredient-details/ingredient-details';
import { Modal } from '@components/modal/modal';
import { useAppDispatch, useAppSelector } from '@services/hooks';
import {
  clearSelectedIngredient,
  selectIngredient,
} from '@services/ingredient-details/ingredient-details-slice';
import {
  selectIngredients,
  selectIngredientsError,
  selectIngredientsStatus,
} from '@services/ingredients/ingredients-slice';

import styles from './ingredient-page.module.css';

export const IngredientPage = ({
  onClose,
}: {
  onClose?: () => void;
}): React.JSX.Element => {
  const { id } = useParams();
  const dispatch = useAppDispatch();
  const ingredients = useAppSelector(selectIngredients);
  const status = useAppSelector(selectIngredientsStatus);
  const error = useAppSelector(selectIngredientsError);
  const ingredient = ingredients.find(({ _id }) => _id === id);

  useEffect(() => {
    if (ingredient) dispatch(selectIngredient(ingredient));
    return (): void => {
      dispatch(clearSelectedIngredient());
    };
  }, [dispatch, ingredient]);

  const details = ingredient ? (
    <IngredientDetails ingredient={ingredient} />
  ) : error ? (
    <p role="alert" className="text text_type_main-default">
      {error}
    </p>
  ) : status === 'succeeded' ? (
    <p role="alert" className="text text_type_main-default">
      Ингредиент не найден
    </p>
  ) : (
    <div role="status" aria-label="Загрузка ингредиента">
      <Preloader />
    </div>
  );

  return onClose ? (
    <Modal title="Детали ингредиента" onClose={onClose}>
      {details}
    </Modal>
  ) : (
    <main className={styles.page}>
      <h1 className="text text_type_main-large">Детали ингредиента</h1>
      {details}
    </main>
  );
};
