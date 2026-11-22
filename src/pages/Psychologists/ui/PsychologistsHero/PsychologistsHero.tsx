import { BookingForm } from '@/features/booking-form/ui/BookingForm/BookingForm';

import heroPsychologists from './assets/hero-psychologists.svg';

import styles from './PsychologistsHero.module.scss';

export const PsychologistsHero = () => {
  return (
    <div className={styles.wrapper}>
      <div className={styles.container}>
        <div className={styles.content}>
          <h1 className={styles.title}>Психологи</h1>
          <p className={styles.text}>
            На этой странице с психологами вы найдёте широкий выбор
            специалистов, которые помогут вам справиться с различными жизненными
            ситуациями.
          </p>
          <BookingForm />
        </div>
        <img className={styles.titleImg} alt="" src={heroPsychologists} />
      </div>
    </div>
  );
};
