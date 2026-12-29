import { useCallback, useEffect } from 'react';
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom';

import { AppHeader } from '@components/app-header/app-header';
import { ProtectedRoute } from '@components/protected-route/protected-route';
import { ForgotPasswordPage } from '@pages/auth/forgot-password-page';
import { LoginPage } from '@pages/auth/login-page';
import { RegisterPage } from '@pages/auth/register-page';
import { ResetPasswordPage } from '@pages/auth/reset-password-page';
import { FeedPage, OrderDetailsPage, OrderStream } from '@pages/feed/feed-page';
import { Home } from '@pages/home/home';
import { IngredientPage } from '@pages/ingredient-page/ingredient-page';
import { NotFoundPage } from '@pages/not-found/not-found-page';
import { ProfileLayout, ProfilePage } from '@pages/profile/profile-page';
import { checkAuth } from '@services/auth/auth-actions';
import { useAppDispatch } from '@services/hooks';
import { fetchIngredients } from '@services/ingredients/ingredients-actions';

import type { Location } from 'react-router-dom';

import styles from './app.module.css';

export const App = (): React.JSX.Element => {
  const dispatch = useAppDispatch();
  const location = useLocation();
  const navigate = useNavigate();
  const background = /^\/(ingredients|feed|profile\/orders)\//.test(location.pathname)
    ? (location.state as { background?: Location } | null)?.background
    : undefined;

  useEffect(() => {
    const request = dispatch(fetchIngredients());
    void dispatch(checkAuth());
    return (): void => {
      request.abort();
    };
  }, [dispatch]);

  const closeDetails = useCallback((): void => {
    void navigate(-1);
  }, [navigate]);

  return (
    <div className={styles.app}>
      <AppHeader />
      <Routes location={background ?? location}>
        <Route path="/" element={<Home />} />
        <Route path="/ingredients/:id" element={<IngredientPage />} />
        <Route element={<OrderStream />}>
          <Route path="/feed" element={<FeedPage />} />
          <Route path="/feed/:id" element={<OrderDetailsPage />} />
        </Route>
        <Route element={<ProtectedRoute onlyGuest />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route path="/profile" element={<ProfileLayout />}>
            <Route index element={<ProfilePage />} />
            <Route element={<OrderStream personal />}>
              <Route path="orders" element={<FeedPage personal />} />
            </Route>
          </Route>
          <Route element={<OrderStream personal />}>
            <Route path="/profile/orders/:id" element={<OrderDetailsPage personal />} />
          </Route>
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      {background && (
        <Routes>
          <Route
            path="/feed/:id"
            element={<OrderDetailsPage onClose={closeDetails} />}
          />
          <Route element={<ProtectedRoute />}>
            <Route
              path="/profile/orders/:id"
              element={<OrderDetailsPage personal onClose={closeDetails} />}
            />
          </Route>
          <Route
            path="/ingredients/:id"
            element={<IngredientPage onClose={closeDetails} />}
          />
        </Routes>
      )}
    </div>
  );
};

export default App;
