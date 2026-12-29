import { useState } from 'react';

type TFormRequest = {
  pending: boolean;
  error: string | null;
  run: (operation: () => Promise<unknown>) => Promise<boolean>;
};

export const useFormRequest = (): TFormRequest => {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (operation: () => Promise<unknown>): Promise<boolean> => {
    setPending(true);
    setError(null);
    try {
      await operation();
      return true;
    } catch (reason) {
      const message = (reason as { message?: unknown } | null)?.message;
      setError(
        typeof message === 'string'
          ? message
          : 'Не удалось выполнить запрос. Попробуйте ещё раз.'
      );
      return false;
    } finally {
      setPending(false);
    }
  };

  return { pending, error, run };
};
