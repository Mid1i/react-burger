import type { FormEvent, ReactNode } from 'react';

import styles from './auth.module.css';

type TAuthFormProps = {
  title: string;
  children: ReactNode;
  footer: ReactNode;
  error: string | null;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export const AuthForm = ({
  title,
  children,
  footer,
  error,
  onSubmit,
}: TAuthFormProps): React.JSX.Element => (
  <main className={styles.page}>
    <h1 className="text text_type_main-medium">{title}</h1>
    <form className={styles.form} onSubmit={onSubmit}>
      {children}
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </form>
    <div className={styles.footer}>{footer}</div>
  </main>
);
