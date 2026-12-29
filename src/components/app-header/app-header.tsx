import {
  BurgerIcon,
  ListIcon,
  Logo,
  ProfileIcon,
} from '@krgaa/react-developer-burger-ui-components';
import { Link, useLocation } from 'react-router-dom';

import styles from './app-header.module.css';

export const AppHeader = (): React.JSX.Element => {
  const { pathname } = useLocation();
  const constructorActive = pathname === '/' || pathname.startsWith('/ingredients/');
  const feedActive = pathname === '/feed' || pathname.startsWith('/feed/');
  const profileActive =
    pathname === '/profile' ||
    pathname.startsWith('/profile/') ||
    ['/login', '/register', '/forgot-password', '/reset-password'].includes(pathname);

  return (
    <header className={styles.header}>
      <nav className={`${styles.menu} p-4`}>
        <div className={styles.menu_part_left}>
          <Link
            to="/"
            className={`${styles.link} ${constructorActive ? styles.link_active : ''}`}
            aria-current={constructorActive ? 'page' : undefined}
          >
            <BurgerIcon type={constructorActive ? 'primary' : 'secondary'} />
            <span className="text text_type_main-default ml-2">Конструктор</span>
          </Link>
          <Link
            to="/feed"
            className={`${styles.link} ml-10 ${feedActive ? styles.link_active : ''}`}
            aria-current={feedActive ? 'page' : undefined}
          >
            <ListIcon type={feedActive ? 'primary' : 'secondary'} />
            <span className="text text_type_main-default ml-2">Лента заказов</span>
          </Link>
        </div>
        <Link to="/" className={styles.logo} aria-label="Stellar Burgers — главная">
          <Logo />
        </Link>
        <Link
          to="/profile"
          className={`${styles.link} ${styles.link_position_last} ${profileActive ? styles.link_active : ''}`}
          aria-current={profileActive ? 'page' : undefined}
        >
          <ProfileIcon type={profileActive ? 'primary' : 'secondary'} />
          <span className="text text_type_main-default ml-2">Личный кабинет</span>
        </Link>
      </nav>
    </header>
  );
};
