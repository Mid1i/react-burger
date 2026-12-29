import { Preloader } from '@krgaa/react-developer-burger-ui-components';
import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { selectAuthChecked, selectUser } from '@services/auth/auth-slice';
import { useAppSelector } from '@services/hooks';

import type { Location } from 'react-router-dom';

type TRedirectState = { from?: Location };

export const ProtectedRoute = ({
  onlyGuest = false,
}: {
  onlyGuest?: boolean;
}): React.JSX.Element => {
  const user = useAppSelector(selectUser);
  const checked = useAppSelector(selectAuthChecked);
  const location = useLocation();

  if (!checked)
    return (
      <div role="status" aria-label="Проверка авторизации">
        <Preloader />
      </div>
    );

  if (!onlyGuest && !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (onlyGuest && user) {
    const from = (location.state as TRedirectState | null)?.from;
    return <Navigate to={from ?? '/'} replace />;
  }

  return <Outlet />;
};
