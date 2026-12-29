import {
  Button,
  Input,
  PasswordInput,
} from '@krgaa/react-developer-burger-ui-components';
import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';

import { resetPassword } from '@utils/api';
import { PASSWORD_RESET_REQUESTED } from '@utils/constants';

import { AuthForm } from './auth-form';
import { useFormRequest } from './use-form-request';

export const ResetPasswordPage = (): React.JSX.Element => {
  const [password, setPassword] = useState('');
  const [token, setToken] = useState('');
  const [resetAllowed] = useState(
    () => localStorage.getItem(PASSWORD_RESET_REQUESTED) === 'true'
  );
  const { pending, error, run } = useFormRequest();
  const location = useLocation();
  const navigate = useNavigate();

  if (!resetAllowed) {
    return <Navigate to="/forgot-password" state={location.state as unknown} replace />;
  }

  return (
    <AuthForm
      title="Восстановление пароля"
      error={error}
      onSubmit={(event) => {
        event.preventDefault();
        void run(async () => {
          await resetPassword(password, token);
          localStorage.removeItem(PASSWORD_RESET_REQUESTED);
          await navigate('/login', { state: location.state as unknown, replace: true });
        });
      }}
      footer={
        <p className="text text_type_main-default">
          Вспомнили пароль?{' '}
          <Link to="/login" state={location.state as unknown}>
            Войти
          </Link>
        </p>
      }
    >
      <PasswordInput
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        name="password"
        placeholder="Введите новый пароль"
        aria-label="Введите новый пароль"
        autoComplete="new-password"
        required
      />
      <Input
        value={token}
        onChange={(event) => setToken(event.target.value)}
        name="token"
        placeholder="Введите код из письма"
        aria-label="Введите код из письма"
        autoComplete="one-time-code"
        required
      />
      <Button htmlType="submit" type="primary" size="medium" disabled={pending}>
        Сохранить
      </Button>
    </AuthForm>
  );
};
