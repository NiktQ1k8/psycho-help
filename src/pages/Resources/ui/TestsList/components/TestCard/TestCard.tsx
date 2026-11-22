import { Link } from 'react-router-dom';

import { getTestImageSrc } from '@/entities/test/api/tests';
import type { TPsyTestListItem } from '@/entities/test/types';
import cover from '@/shared/assets/images/resources/test-cover.png';
import { SLUG } from '@/shared/config/slug';
import { pluralizeRu } from '@/shared/lib/format';

import styles from './TestCard.module.scss';

interface ITestCardProps {
  test: TPsyTestListItem;
}

export const TestCard = ({ test }: ITestCardProps) => {
  const questionCount = test.type === 'Медицинский' ? test.questions_count : 0;
  const duration = test.estimated_duration_minutes;

  return (
    <Link
      className={styles.root}
      aria-label={test.title}
      to={`${SLUG.TEST}/${test.id}`}
    >
      <img
        className={styles.image}
        alt=""
        loading="lazy"
        src={test.image ? getTestImageSrc(test.image) : cover}
        onError={({ currentTarget }) => {
          if (currentTarget.getAttribute('src') !== cover)
            currentTarget.src = cover;
        }}
      />
      <div className={styles.content}>
        <div className={styles.description}>
          <h2 className={styles.title}>{test.title}</h2>
          {test.description && (
            <p className={styles.text}>{test.description}</p>
          )}
        </div>
        {(!!questionCount || !!duration) && (
          <div className={styles.info}>
            {!!questionCount && (
              <span>
                {questionCount}{' '}
                {pluralizeRu(questionCount, ['вопрос', 'вопроса', 'вопросов'])}
              </span>
            )}
            {!!duration && (
              <span>
                {duration}{' '}
                {pluralizeRu(duration, ['минута', 'минуты', 'минут'])}
              </span>
            )}
          </div>
        )}
      </div>
    </Link>
  );
};
