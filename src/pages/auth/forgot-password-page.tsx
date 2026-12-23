import { Button, EmailInput } from '@krgaa/react-developer-burger-ui-components';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import { requestPasswordReset } from '@utils/api';
import { PASSWORD_RESET_REQUESTED } from '@utils/constants';

import { AuthForm } from './auth-form';
import { useFormRequest } from './use-form-request';

export const ForgotPasswordPage = (): React.JSX.Element => {
  const [email, setEmail] = useState('');
  const { pending, error, run } = useFormRequest();
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <AuthForm
      title="Восстановление пароля"
      error={error}
      onSubmit={(event) => {
        event.preventDefault();
        void run(async () => {
          await requestPasswordReset(email);
          localStorage.setItem(PASSWORD_RESET_REQUESTED, 'true');
          await navigate('/reset-password', { state: location.state as unknown });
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
      <EmailInput
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        name="email"
        placeholder="Укажите e-mail"
        aria-label="Укажите e-mail"
        autoComplete="email"
        required
      />
      <Button htmlType="submit" type="primary" size="medium" disabled={pending}>
        Восстановить
      </Button>
    </AuthForm>
  );
};
