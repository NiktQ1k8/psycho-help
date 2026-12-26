import ButtonIcon from '@/shared/assets/images/main/question/button.svg?react';

import styles from './Question.module.scss';

export const Question = ({
  ask,
  answer,
  groupName,
}: {
  ask: string;
  answer: string;
  groupName: string;
}) => (
  <details className={styles.wrapper} name={groupName} suppressHydrationWarning>
    <summary className={styles.ask}>
      <span className={styles.p}>{ask}</span>
      <ButtonIcon className={styles.button} aria-hidden />
    </summary>
    <p className={styles.answer}>{answer}</p>
  </details>
);
