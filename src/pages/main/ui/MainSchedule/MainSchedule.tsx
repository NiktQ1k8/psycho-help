import { mainSchedule } from '../../model/mainContent';
import ImageSchedule from './assets/main-schedule.svg';

import styles from './MainSchedule.module.scss';

export const MainSchedule = () => {
  return (
    <section
      className={styles.root}
      aria-labelledby="schedule-title"
      id="schedule"
    >
      <h2 className={styles.title} id="schedule-title">
        График работы
      </h2>
      <dl className={styles.list}>
        {mainSchedule.map(({ label, start, end }) => (
          <div className={styles.card} key={label}>
            <dt className={styles.label}>{label}</dt>
            <dd className={styles.time}>
              <time dateTime={start.padStart(5, '0')}>{start}</time>
              {' – '}
              <time dateTime={end}>{end}</time>
            </dd>
          </div>
        ))}
      </dl>
      <img className={styles.image} alt="" src={ImageSchedule} />
    </section>
  );
};
