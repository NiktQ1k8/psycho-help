import { SLUG } from '@/shared/config/slug';
import { ButtonLink } from '@/shared/ui/button-link/ButtonLink';

import ImageBook from './assets/main-details-book.svg';
import ImagePsychologist from './assets/main-details-psychologist.svg';

import styles from './MainDetails.module.scss';

export const MainDetails = () => {
  return (
    <section
      className={styles.root}
      aria-labelledby="details-title"
      id="details"
    >
      <h2 className={styles.title} id="details-title">
        Особенности работы
      </h2>
      <ul className={styles.list} role="list">
        <li className={styles.card}>
          <div className={styles.info}>
            <h3 className={styles.heading}>Перенос или пропуск консультации</h3>
            <p className={styles.text}>
              Если встречу нужно перенести, просьба сообщить об этом заранее.
              Пропуск без предупреждения не допускается
            </p>
          </div>
          <img className={styles.book} alt="" src={ImageBook} />
        </li>
        <li className={styles.card}>
          <div className={styles.info}>
            <h3 className={styles.heading}>График работы</h3>
            <p className={styles.text}>
              Служба доступна в течение всего года. Приём ведётся в будние дни,
              кроме официальных праздников
            </p>
          </div>
        </li>
        <li className={styles.card}>
          <div className={styles.info}>
            <h3 className={styles.heading}>Формат консультаций</h3>
            <p className={styles.text}>
              Очная встреча в вузе или дистанционно по телефону, через
              мессенджеры, Zoom, Skype или e-mail
            </p>
          </div>
        </li>
        <li className={styles.card}>
          <div className={styles.info}>
            <h3 className={styles.heading} id="details-psychologists">
              Компетентные психологи
            </h3>
            <p className={styles.text}>
              Наши специалисты имеют высшее психологическое образование и
              практический опыт. Мы гарантируем бережную и профессиональную
              помощь
            </p>
          </div>
          <ButtonLink
            className={styles.link}
            aria-describedby="details-psychologists"
            color="neutral"
            to={SLUG.PSYCHOLOGISTS}
          >
            Смотреть всех
          </ButtonLink>
          <img className={styles.psychologist} alt="" src={ImagePsychologist} />
        </li>
      </ul>
    </section>
  );
};
