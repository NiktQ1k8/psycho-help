import { clsx } from 'clsx';

import styles from './Loader.module.scss';

interface ILoaderProps {
  inline?: boolean;
}

export const Loader = ({ inline = false }: ILoaderProps) => (
  <div className={clsx(styles.loader__wrapper, inline && styles.inline)}>
    <span className={styles.loader__item} aria-hidden />
    <span className={styles.loader__text}>Загрузка...</span>
  </div>
);
