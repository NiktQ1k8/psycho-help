import { clsx } from 'clsx';
import { useEffect, useRef, useState } from 'react';

import styles from './BackToTop.module.scss';

const handleClick = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

export const BackToTop = () => {
  const [visible, setVisible] = useState(false);
  const lastScroll = useRef<number>(
    typeof window !== 'undefined' ? window.scrollY : 0,
  );

  useEffect(() => {
    const onScroll = () => {
      const current = window.scrollY;
      const isScrollingUp = current < lastScroll.current;
      const pastThreshold = current > 300;
      setVisible(isScrollingUp && pastThreshold);
      lastScroll.current = current;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    lastScroll.current = window.scrollY;
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <button
      className={clsx(styles.button, visible && styles.visible)}
      aria-label="Наверх"
      onClick={handleClick}
      title="Наверх"
      type="button"
    >
      <span className={styles.icon} aria-hidden>
        ↑
      </span>
    </button>
  );
};
