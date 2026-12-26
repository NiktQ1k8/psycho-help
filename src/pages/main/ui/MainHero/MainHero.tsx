import { BookingForm } from '@/features/booking-form/ui/BookingForm/BookingForm';

import ImageHero from './assets/main-hero.svg';

import styles from './MainHero.module.scss';

export const MainHero = () => (
  <section className={styles.root} id="hero">
    <div className={styles.content}>
      <h1 className={styles.title}>
        Помощь психолога для студентов и сотрудников
      </h1>
      <p className={styles.text}>
        Иногда справляться с трудностями в одиночку тяжело. Наши психологи
        помогут найти выход. Консультации бесплатны, конфиденциальны и доступны
        очно или онлайн
      </p>
      <BookingForm />
    </div>
    <img
      className={styles.image}
      alt=""
      height={420}
      src={ImageHero}
      width={594}
    />
  </section>
);
