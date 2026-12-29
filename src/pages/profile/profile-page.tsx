import {
  Button,
  EmailInput,
  Input,
  PasswordInput,
} from '@krgaa/react-developer-burger-ui-components';
import { useRef, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';

import { useFormRequest } from '@pages/auth/use-form-request';
import { logoutUser, saveUser } from '@services/auth/auth-actions';
import { selectUser } from '@services/auth/auth-slice';
import { useAppDispatch, useAppSelector } from '@services/hooks';

import type { TUser } from '@utils/types';

import styles from './profile.module.css';

export const ProfileLayout = (): React.JSX.Element => {
  const dispatch = useAppDispatch();
  const { pending, error, run } = useFormRequest();

  return (
    <main className={styles.layout}>
      <aside className={styles.sidebar}>
        <nav
          className={`${styles.navigation} text text_type_main-medium`}
          aria-label="Личный кабинет"
        >
          <NavLink
            end
            to="/profile"
            className={({ isActive }) => (isActive ? styles.active : '')}
          >
            Профиль
          </NavLink>
          <NavLink
            to="/profile/orders"
            className={({ isActive }) => (isActive ? styles.active : '')}
          >
            История заказов
          </NavLink>
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              void run(() => dispatch(logoutUser()).unwrap());
            }}
          >
            Выход
          </button>
        </nav>
        {error && (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        )}
        <p className="text text_type_main-default text_color_inactive mt-20">
          В этом разделе вы можете изменить свои персональные данные
        </p>
      </aside>
      <Outlet />
    </main>
  );
};

const ProfileForm = ({ user }: { user: TUser }): React.JSX.Element => {
  const dispatch = useAppDispatch();
  const nameInput = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [password, setPassword] = useState('');
  const { pending, error, run } = useFormRequest();
  const dirty = name !== user.name || email !== user.email || password !== '';

  return (
    <form
      className={styles.form}
      onSubmit={(event) => {
        event.preventDefault();
        void run(async () => {
          const updated = await dispatch(saveUser({ name, email, password })).unwrap();
          setName(updated.name);
          setEmail(updated.email);
          setPassword('');
        });
      }}
    >
      <Input
        ref={nameInput}
        value={name}
        onChange={(event) => setName(event.target.value)}
        icon="EditIcon"
        onIconClick={() => nameInput.current?.focus()}
        name="name"
        placeholder="Имя"
        aria-label="Имя"
        required
      />
      <EmailInput
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        isIcon
        name="email"
        placeholder="Логин"
        aria-label="Логин"
        required
      />
      <PasswordInput
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        icon="EditIcon"
        name="password"
        placeholder="Пароль"
        aria-label="Пароль"
        autoComplete="new-password"
      />
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
      {dirty && (
        <div className={styles.actions}>
          <Button
            htmlType="button"
            type="secondary"
            size="medium"
            disabled={pending}
            onClick={() => {
              setName(user.name);
              setEmail(user.email);
              setPassword('');
            }}
          >
            Отмена
          </Button>
          <Button htmlType="submit" type="primary" size="medium" disabled={pending}>
            Сохранить
          </Button>
        </div>
      )}
    </form>
  );
};

export const ProfilePage = (): React.JSX.Element | null => {
  const user = useAppSelector(selectUser);
  return user ? <ProfileForm user={user} /> : null;
};

export const ProfileOrderPage = (): React.JSX.Element => (
  <section className={styles.orders}>
    <h1 className="text text_type_main-medium">История заказов</h1>
    <p className="text text_type_main-default text_color_inactive mt-4">
      Страница находится в разработке
    </p>
  </section>
);
