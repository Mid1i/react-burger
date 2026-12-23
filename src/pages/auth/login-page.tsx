import {
  Button,
  EmailInput,
  PasswordInput,
} from '@krgaa/react-developer-burger-ui-components';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

import { loginUser } from '@services/auth/auth-actions';
import { useAppDispatch } from '@services/hooks';

import { AuthForm } from './auth-form';
import { useFormRequest } from './use-form-request';

export const LoginPage = (): React.JSX.Element => {
  const dispatch = useAppDispatch();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { pending, error, run } = useFormRequest();

  return (
    <AuthForm
      title="Вход"
      error={error}
      onSubmit={(event) => {
        event.preventDefault();
        void run(() => dispatch(loginUser({ email, password })).unwrap());
      }}
      footer={
        <>
          <p className="text text_type_main-default">
            Вы — новый пользователь?{' '}
            <Link to="/register" state={location.state as unknown}>
              Зарегистрироваться
            </Link>
          </p>
          <p className="text text_type_main-default">
            Забыли пароль?{' '}
            <Link to="/forgot-password" state={location.state as unknown}>
              Восстановить пароль
            </Link>
          </p>
        </>
      }
    >
      <EmailInput
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        name="email"
        placeholder="E-mail"
        aria-label="E-mail"
        autoComplete="email"
        required
      />
      <PasswordInput
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        name="password"
        placeholder="Пароль"
        aria-label="Пароль"
        autoComplete="current-password"
        required
      />
      <Button htmlType="submit" type="primary" size="medium" disabled={pending}>
        Войти
      </Button>
    </AuthForm>
  );
};
