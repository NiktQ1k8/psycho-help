import { useState } from 'react';

import { useIsClient } from '@/shared/hooks/use-is-client';
import { ButtonLink } from '@/shared/ui/ButtonLink/ButtonLink';

import CookieDocumet from './assets/cookie.pdf';

import styles from './CookieBanner.module.scss';

const LOCAL_STORAGE_KEY = 'cookieBanner';

const shouldShowBanner = () => {
  if (typeof window === 'undefined') return false;
  try {
    return !localStorage.getItem(LOCAL_STORAGE_KEY);
  } catch {
    return true;
  }
};

export const CookieBanner = () => {
  const [isShown, setIsShown] = useState(shouldShowBanner);
  const isClient = useIsClient();

  if (!isClient || !isShown) {
    return null;
  }

  return (
    <div className={styles.root}>
      <p>
        Этот сайт использует файлы{' '}
        <a
          className={styles.link}
          href={CookieDocumet}
          rel="noopener noreferrer"
          target="_blank"
        >
          cookie
        </a>{' '}
        для лучшей работы
      </p>
      <ButtonLink
        className={styles.button}
        onClick={() => {
          try {
            localStorage.setItem(LOCAL_STORAGE_KEY, 'true');
          } catch {
            // Закрываем баннер на текущей странице и при недоступном хранилище.
          }
          setIsShown(false);
        }}
      >
        Хорошо
      </ButtonLink>
    </div>
  );
};
