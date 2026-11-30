import { SLUG } from '@/shared/config/slug';
import { ButtonLink } from '@/shared/ui/ButtonLink/ButtonLink';

import egorImg from './assets/egor.png';

import styles from './GreetingCard.module.scss';

interface IGreetingCardProps {
  userName: string;
}

export const GreetingCard = ({ userName }: IGreetingCardProps) => (
  <div className={styles.card}>
    <div className={styles.content}>
      <h2 className={styles.title}>Здравствуйте, {userName}!</h2>
      <p className={styles.text}>
        Ваши записи и свободные окна — здесь.
        <br />
        Выберите удобное время или специалиста.
      </p>
      <ButtonLink
        className={styles.button}
        to={`${SLUG.CABINET}?tab=userAppointments`}
      >
        Записаться
      </ButtonLink>
    </div>
    <div className={styles.illustration}>
      <img className={styles.image} alt="Иллюстрация" src={egorImg} />
    </div>
  </div>
);
