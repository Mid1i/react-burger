import {
  Button,
  EmailInput,
  Input,
  PasswordInput,
} from '@krgaa/react-developer-burger-ui-components';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

import { registerUser } from '@services/auth/auth-actions';
import { useAppDispatch } from '@services/hooks';

import { AuthForm } from './auth-form';
import { useFormRequest } from './use-form-request';

export const RegisterPage = (): React.JSX.Element => {
  const dispatch = useAppDispatch();
  const location = useLocation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { pending, error, run } = useFormRequest();

  return (
    <AuthForm
      title="Регистрация"
      error={error}
      onSubmit={(event) => {
        event.preventDefault();
        void run(() => dispatch(registerUser({ name, email, password })).unwrap());
      }}
      footer={
        <p className="text text_type_main-default">
          Уже зарегистрированы?{' '}
          <Link to="/login" state={location.state as unknown}>
            Войти
          </Link>
        </p>
      }
    >
      <Input
        value={name}
        onChange={(event) => setName(event.target.value)}
        name="name"
        placeholder="Имя"
        aria-label="Имя"
        autoComplete="name"
        required
      />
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
        autoComplete="new-password"
        required
      />
      <Button htmlType="submit" type="primary" size="medium" disabled={pending}>
        Зарегистрироваться
      </Button>
    </AuthForm>
  );
};
