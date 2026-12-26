import { QuestionsList } from '@/features/faq/ui/QuestionsList/QuestionsList';
import { PageMetadata } from '@/shared/ui/PageMetadata/PageMetadata';

import { faq, TRANSLATES } from '../../model/constants';
import FaqImage from './assets/faq-illustration.png';

import styles from './Faq.module.scss';

export default function Faq() {
  return (
    <div className={styles.container}>
      <PageMetadata
        description="Как перенести или отменить встречу с психологом, сколько длится консультация и когда возможен внеочередной приём в Московском Политехе."
        title="Частые вопросы о консультациях"
      />
      <div className={styles.wrapper}>
        <div className={styles.header}>
          <div className={styles.headline}>
            <h1 className={styles.faq}>{TRANSLATES.title}</h1>
            <p className={styles.description}>{TRANSLATES.description}</p>
          </div>
          <img
            className={styles.image}
            alt={TRANSLATES.imgAlt}
            height={524}
            src={FaqImage}
            width={718}
          />
        </div>
        <QuestionsList questions={faq} />
      </div>
    </div>
  );
}
