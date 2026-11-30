import { QuestionsList } from '@/features/faq/ui/QuestionsList/QuestionsList';

import { faq, TRANSLATES } from '../../model/constants';
import FaqImage from './assets/faq-illustration.png';

import styles from './Faq.module.scss';

export const Faq = () => (
  <div className={styles.container}>
    <div className={styles.wrapper}>
      <div className={styles.header}>
        <div className={styles.headline}>
          <h1 className={styles.faq}>{TRANSLATES.title}</h1>
          <p className={styles.description}>{TRANSLATES.description}</p>
        </div>
        <img className={styles.image} alt={TRANSLATES.imgAlt} src={FaqImage} />
      </div>
      <QuestionsList questions={faq} />
    </div>
  </div>
);
