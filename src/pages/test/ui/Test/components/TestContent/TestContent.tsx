import { clsx } from 'clsx';
import { useEffect, useRef, useState } from 'react';

import {
  getMockTestResults,
  isMockTestType,
  mockTest,
  mockTestQuestions,
} from '@/entities/test/model/mock';
import {
  readMockTestAttempt,
  saveMockTestAttempt,
  type TMockTestAttempt,
} from '@/entities/test/model/mock-attempt';
import cover from '@/shared/assets/images/resources/test-cover.png';
import { SLUG } from '@/shared/config/slug';
import { Breadcrumbs } from '@/shared/ui/Breadcrumbs/Breadcrumbs';
import { ButtonLink } from '@/shared/ui/ButtonLink/ButtonLink';
import { PageMetadata } from '@/shared/ui/PageMetadata/PageMetadata';
import { QuestionnaireMeta } from '@/shared/ui/QuestionnaireMeta/QuestionnaireMeta';
import { Contacts } from '@/widgets/Contacts/ui/Contacts/Contacts';

import { TestQuestion } from '../TestQuestion/TestQuestion';
import { TestResult } from '../TestResult/TestResult';

import styles from './TestContent.module.scss';

interface ITestContentProps {
  userId?: string;
}

const breadcrumbItems = [
  { label: 'Полезные материалы', to: SLUG.RESOURCES_ARTICLES },
  { label: 'Тесты', to: SLUG.RESOURCES_TESTS },
];

const storageErrorText =
  'Не удалось сохранить прохождение в браузере. Если уйти со страницы, последние изменения могут потеряться.';

export const TestContent = ({ userId }: ITestContentProps) => {
  const [attempt, setAttempt] = useState(() => readMockTestAttempt(userId));
  const [isAttemptOpen, setIsAttemptOpen] = useState(false);
  const [reviewIndex, setReviewIndex] = useState<number | null>(null);
  const [storageError, setStorageError] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const results =
    attempt?.answers.length === mockTest.questions_count
      ? getMockTestResults(attempt.answers)
      : undefined;
  const title = results ? 'Результат тестирования' : mockTest.title;
  const error = storageError ? storageErrorText : undefined;

  useEffect(() => {
    if (!isAttemptOpen) {
      headingRef.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }, [isAttemptOpen]);

  const save = (next: TMockTestAttempt) => {
    setAttempt(next);
    setStorageError(!saveMockTestAttempt(userId, next));
  };

  const start = () => {
    if (!attempt || results) save({ answers: [] });
    setReviewIndex(null);
    setIsAttemptOpen(true);
  };

  const index = reviewIndex ?? attempt?.answers.length ?? 0;
  const question = mockTestQuestions[index];
  if (isAttemptOpen && attempt && question) {
    const answer =
      reviewIndex === null ? attempt.selected : attempt.answers[index];

    const questionContent = (
      <TestQuestion
        answer={answer ? { option_ids: [answer] } : undefined}
        error={error}
        isAnswered={reviewIndex !== null}
        isSaving={false}
        key={question.id}
        onBack={() => {
          if (index === 0) {
            setReviewIndex(null);
            setIsAttemptOpen(false);
          } else {
            setReviewIndex(index - 1);
          }
        }}
        onChange={(next) => {
          if (reviewIndex === null && 'option_ids' in next) {
            const [selected] = next.option_ids;
            if (isMockTestType(selected)) {
              save({ answers: attempt.answers, selected });
            }
          }
        }}
        onNext={() => {
          if (reviewIndex !== null) {
            const nextIndex = index + 1;
            setReviewIndex(
              nextIndex < attempt.answers.length ? nextIndex : null,
            );
          } else if (attempt.selected) {
            const answers = [...attempt.answers, attempt.selected];
            save({ answers });
            if (answers.length === mockTest.questions_count) {
              setIsAttemptOpen(false);
            }
          }
        }}
        question={question}
        questionCount={mockTest.questions_count}
      />
    );

    return (
      <>
        <PageMetadata title={title} />
        {questionContent}
      </>
    );
  }

  const breadcrumbs = <Breadcrumbs current={title} items={breadcrumbItems} />;

  return (
    <div
      className={clsx(styles.root, results && styles.resultPage)}
      aria-labelledby="test-title"
    >
      <PageMetadata title={title} />
      {results ? (
        <div className={styles.resultContent}>
          {breadcrumbs}
          <TestResult
            error={error}
            headingRef={headingRef}
            onRestart={start}
            results={results}
            title={title}
          />
        </div>
      ) : (
        <>
          {breadcrumbs}
          <div className={styles.hero}>
            <div className={styles.intro}>
              <h1
                className={styles.title}
                id="test-title"
                ref={headingRef}
                tabIndex={-1}
              >
                {title}
              </h1>
              <p className={styles.description}>{mockTest.description}</p>
              <QuestionnaireMeta
                estimated_duration_minutes={mockTest.estimated_duration_minutes}
                questions_count={mockTest.questions_count}
                textClassName={styles.infoText}
              />
              <div className={styles.actions}>
                <ButtonLink className={styles.startButton} onClick={start}>
                  {attempt ? 'Продолжить тест' : 'Начать'}
                </ButtonLink>
                {error && <p role="alert">{error}</p>}
              </div>
            </div>
            <img className={styles.cover} alt="" src={cover} />
          </div>
        </>
      )}
      <Contacts />
    </div>
  );
};
