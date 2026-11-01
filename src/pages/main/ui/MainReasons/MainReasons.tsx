import { mainReasons } from '../../model/mainContent';

import styles from './MainReasons.module.scss';

export const MainReasons = () => {
  return (
    <section
      className={styles.root}
      aria-labelledby="reasons-title"
      id="reasons"
    >
      <h2 className={styles.title} id="reasons-title">
        Чем психолог может помочь?
      </h2>
      <ul className={styles.list} role="list">
        {mainReasons.map(({ text, image }) => (
          <li className={styles.card} key={image}>
            <img className={styles.image} alt="" src={image} />
            <p className={styles.text}>{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
};
