import { useState } from 'react';

import { ButtonLink } from '@/shared/ui/ButtonLink/ButtonLink';

import CookieDocumet from './assets/cookie.pdf';

import styles from './CookieBanner.module.scss';

const LOCAL_STORAGE_KEY = 'cookieBanner';

export const CookieBanner = () => {
  const [isShown, setIsShown] = useState(
    () => !localStorage.getItem(LOCAL_STORAGE_KEY),
  );

  if (!isShown) {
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
          localStorage.setItem(LOCAL_STORAGE_KEY, 'true');
          setIsShown(false);
        }}
      >
        Хорошо
      </ButtonLink>
    </div>
  );
};
