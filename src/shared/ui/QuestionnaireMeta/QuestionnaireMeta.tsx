import { clsx } from 'clsx';

import InfoIcon from '@/shared/assets/images/resources/info-icon.svg?react';
import WallClockIcon from '@/shared/assets/images/resources/wall-clock-icon.svg?react';
import { pluralizeRu } from '@/shared/lib/format';

import styles from './QuestionnaireMeta.module.scss';

interface IQuestionnaireMetaProps {
  questions_count?: number;
  estimated_duration_minutes?: number | null;
  textClassName?: string;
}

export const QuestionnaireMeta = ({
  questions_count,
  estimated_duration_minutes,
  textClassName,
}: IQuestionnaireMetaProps) => {
  const questionCount = questions_count ?? 0;
  const duration = estimated_duration_minutes ?? 0;
  const hasQuestions = questionCount > 0;
  const hasDuration = duration > 0;
  if (!hasQuestions && !hasDuration) return null;

  return (
    <ul className={styles.list} aria-label="О материале" role="list">
      {hasQuestions && (
        <li className={styles.item}>
          <InfoIcon className={styles.icon} aria-hidden />
          <span className={clsx(styles.text, textClassName)}>
            {questionCount}{' '}
            {pluralizeRu(questionCount, ['вопрос', 'вопроса', 'вопросов'])}
          </span>
        </li>
      )}
      {hasDuration && (
        <li className={styles.item}>
          <WallClockIcon className={styles.icon} aria-hidden />
          <span className={clsx(styles.text, textClassName)}>
            {duration} {pluralizeRu(duration, ['минута', 'минуты', 'минут'])}
          </span>
        </li>
      )}
    </ul>
  );
};
