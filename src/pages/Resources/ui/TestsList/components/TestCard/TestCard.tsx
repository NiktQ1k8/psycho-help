import { Link } from 'react-router-dom';

import { getTestImageSrc } from '@/entities/test/api/tests';
import type { TPsyTestListItem } from '@/entities/test/types';
import cover from '@/shared/assets/images/resources/test-cover.png';
import { SLUG } from '@/shared/config/slug';
import { pluralizeRu } from '@/shared/lib/format';

import styles from './TestCard.module.scss';

interface ITestCardProps {
  test: Omit<TPsyTestListItem, 'created_at' | 'url'>;
}

export const TestCard = ({ test }: ITestCardProps) => {
  const questionCount = test.type === 'Медицинский' ? test.questions_count : 0;
  const duration = test.estimated_duration_minutes ?? 0;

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
        onError={({ currentTarget }) => {
          if (currentTarget.getAttribute('src') !== cover) {
            currentTarget.src = cover;
          }
        }}
        src={test.image ? getTestImageSrc(test.image) : cover}
      />
      <div className={styles.content}>
        <div className={styles.description}>
          <h2 className={styles.title}>{test.title}</h2>
          {test.description && (
            <p className={styles.text}>{test.description}</p>
          )}
        </div>
        {(questionCount > 0 || duration > 0) && (
          <div className={styles.info}>
            {questionCount > 0 && (
              <span>
                {questionCount}{' '}
                {pluralizeRu(questionCount, ['вопрос', 'вопроса', 'вопросов'])}
              </span>
            )}
            {duration > 0 && (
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
