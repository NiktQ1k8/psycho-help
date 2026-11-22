import styles from './PageLoader.module.scss';

export const PageLoader = () => (
  <div className={styles.loaderCenter}>
    <div className={styles.loader__wrapper}>
      <span className={styles.loader__item} />
      <span className={styles.loader__text}>Загрузка...</span>
    </div>
  </div>
);
