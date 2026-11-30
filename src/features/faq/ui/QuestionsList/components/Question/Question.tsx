import { clsx } from 'clsx';
import { useId } from 'react';

import ButtonIcon from '@/shared/assets/images/main/question/button.svg?react';

import styles from './Question.module.scss';

export const Question = ({
  id,
  ask,
  answer,
  onToggle,
  isActive,
}: {
  id: number;
  ask: string;
  answer: string;
  onToggle: (param: number) => void;
  isActive: boolean;
}) => {
  const answerId = useId();

  return (
    <div className={clsx(styles.wrapper, isActive && styles.active)}>
      <button
        className={styles.ask}
        aria-controls={answerId}
        aria-expanded={isActive}
        onClick={() => onToggle(id)}
        type="button"
      >
        <span className={styles.p}>{ask}</span>
        <ButtonIcon className={styles.button} aria-hidden />
      </button>
      <p className={styles.answer} hidden={!isActive} id={answerId}>
        {answer}
      </p>
    </div>
  );
};
