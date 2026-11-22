import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';

import { useAuth } from '@/entities/auth/model/useAuth';
import { testQueries, testQueryKey } from '@/entities/test/api/queries';
import { getTestImageSrc, testApi } from '@/entities/test/api/tests';
import type { TTestAnswer } from '@/entities/test/types';
import { ModalWindow } from '@/features/auth/modal/modal';
import { useResourceAttempts } from '@/features/resource-questionnaire/model/attempts';
import { ResourceUnavailable } from '@/features/resources/ui/ResourceUnavailable/ResourceUnavailable';
import { getRequestErrorMessage } from '@/shared/api/errors';
import cover from '@/shared/assets/images/resources/test-cover.png';
import { SLUG } from '@/shared/config/slug';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { Breadcrumbs } from '@/shared/ui/breadcrumbs/Breadcrumbs';
import { ButtonLink } from '@/shared/ui/button-link/ButtonLink';
import { QuestionnaireMeta } from '@/shared/ui/questionnaire-meta/QuestionnaireMeta';

import { TestQuestion } from '../TestQuestion/TestQuestion';
import { TestResult } from '../TestResult/TestResult';

import styles from './Test.module.scss';

interface ITestContentProps {
  testId: string;
  userId: string;
  isStudent: boolean;
}

type TAttemptAction =
  | { type: 'start' }
  | {
      type: 'answer';
      attemptId: string;
      questionId: string;
      answer: TTestAnswer;
    };

const getStatus = (error: unknown) =>
  isAxiosError(error) ? error.response?.status : undefined;

const isMissingResource = (error: unknown) => {
  const status = getStatus(error);
  return status === 404 || status === 422;
};

const getAttemptError = (
  error: unknown,
  action: TAttemptAction['type'] | undefined,
) => {
  const status = getStatus(error);
  if (status === 404)
    return action === 'start'
      ? 'Тест больше недоступен. Выберите другой тест в каталоге.'
      : 'Это прохождение больше недоступно.';
  if (status === 422 && action === 'answer')
    return 'Сервер не принял ответ. Проверьте его и отправьте снова.';
  if (status === 409) {
    return action === 'start'
      ? 'В этом тесте пока нет вопросов. Выберите другой тест.'
      : 'Прогресс теста изменился. Проверьте текущий вопрос перед отправкой ответа.';
  }
  const fallback =
    action === 'answer'
      ? 'Не удалось сохранить ответ. Проверьте его и повторите попытку.'
      : 'Не удалось начать тест. Повторите попытку или вернитесь к каталогу.';
  return getRequestErrorMessage(error, fallback);
};

const getExternalUrl = (value: string | null | undefined) => {
  if (!value) return undefined;
  try {
    const { protocol, href } = new URL(value);
    if (protocol === 'https:' || protocol === 'http:') return href;
  } catch {
    return undefined;
  }
};

const TestContent = ({ testId, userId, isStudent }: ITestContentProps) => {
  const queryClient = useQueryClient();
  const testQuery = useQuery(testQueries.byId(testId));
  const isMissing = isMissingResource(testQuery.error);
  const test = isMissing ? undefined : testQuery.data;
  const [isAttemptOpen, setAttemptOpen] = useState(false);
  const [reviewIndex, setReviewIndex] = useState<number | null>(null);
  const [isLoginOpen, setLoginOpen] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const attemptId = useResourceAttempts(
    (state) =>
      (isStudent && state.users[userId]?.testAttemptIds?.[testId]) || '',
  );
  const draft = useResourceAttempts(
    (state) => state.testDrafts[userId]?.[testId],
  );
  const { rememberTestAttempt, setTestDraft, clearTestDraft } =
    useResourceAttempts.getState();

  const attemptQuery = useQuery(testQueries.attempt(testId, userId, attemptId));
  const isAttemptMissing = isMissingResource(attemptQuery.error);
  const attempt = isAttemptMissing ? undefined : attemptQuery.data;
  const questionCountQuery = useQuery({
    ...testQueries.questionCount(testId),
    enabled: test?.type === 'Медицинский',
  });
  const questionCount =
    questionCountQuery.data ??
    (attempt?.completed_at ? attempt.answers.length : undefined);
  const progressError =
    attemptQuery.isError && !isAttemptMissing
      ? getRequestErrorMessage(
          attemptQuery.error,
          'Не удалось загрузить прохождение.',
        )
      : undefined;
  const question = attempt?.next_question;
  const reviewedAnswer =
    reviewIndex === null ? undefined : attempt?.answers[reviewIndex];
  const draftMatchesQuestion =
    draft &&
    draft.attemptId === attempt?.id &&
    draft.questionId === question?.id;
  const isArchived = isMissing && !!attempt;
  const isPassage = isAttemptOpen && !!question;
  const focusResult = isAttemptOpen && !!attempt?.completed_at;
  const hasDetails = !!test || isArchived;
  const title = test?.title ?? attempt?.test_title;
  usePageTitle(title ?? 'Тест');

  useEffect(() => {
    if (draft && (isAttemptMissing || (attempt && !draftMatchesQuestion)))
      clearTestDraft(userId, testId);
  }, [
    attempt,
    clearTestDraft,
    draft,
    draftMatchesQuestion,
    isAttemptMissing,
    testId,
    userId,
  ]);

  useEffect(() => {
    if (focusResult) {
      headingRef.current?.focus();
    } else if (hasDetails && !isPassage) {
      headingRef.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }, [focusResult, hasDetails, isPassage]);

  const mutationScope = `psy-test:${userId}:${testId}`;
  const mutation = useMutation({
    mutationKey: [testQueryKey.attempt, userId, testId],
    scope: { id: mutationScope },
    networkMode: 'always',
    mutationFn: (action: TAttemptAction) => {
      const run = async () => {
        if (useAuth.getState().user?.id !== userId)
          throw new Error('Сессия изменилась');
        if (action.type === 'start') return testApi.startAttempt(testId);

        const progress = await testApi.attempt(testId, action.attemptId);
        if (
          progress.user_id !== userId ||
          useAuth.getState().user?.id !== userId
        )
          throw new Error('Сессия изменилась');
        if (progress.next_question?.id !== action.questionId) return progress;

        return testApi.saveAnswer(
          testId,
          action.attemptId,
          action.questionId,
          action.answer,
        );
      };

      // Сериализуем проверку и отправку также между вкладками браузера.
      return navigator.locks
        ? navigator.locks.request(mutationScope, run)
        : run();
    },
    onSuccess: async (progress) => {
      if (progress.user_id !== userId || useAuth.getState().user?.id !== userId)
        return;
      const { queryKey } = testQueries.attempt(testId, userId, progress.id);
      await queryClient.cancelQueries({ queryKey });
      if (useAuth.getState().user?.id !== userId) return;
      queryClient.setQueryData(queryKey, progress);
      rememberTestAttempt(userId, testId, progress.id);
      const currentDraft =
        useResourceAttempts.getState().testDrafts[userId]?.[testId];
      if (
        currentDraft &&
        (currentDraft.attemptId !== progress.id ||
          currentDraft.questionId !== progress.next_question?.id)
      ) {
        clearTestDraft(userId, testId);
      }
    },
    onError: async (error, action) => {
      if (useAuth.getState().user?.id !== userId) return;
      const status = getStatus(error);
      if (action.type === 'answer' && status !== 422) {
        const progress = await attemptQuery.refetch();
        if (progress.isError) setAttemptOpen(false);
      } else if (action.type === 'start' && status === 404) {
        await testQuery.refetch();
      }
    },
  });

  const start = () => {
    mutation.reset();
    setReviewIndex(null);
    if (question) {
      setAttemptOpen(true);
      return;
    }
    mutation.mutate(
      { type: 'start' },
      { onSuccess: (progress) => setAttemptOpen(!!progress.next_question) },
    );
  };

  const save = (answer: TTestAnswer) => {
    if (!attempt || !question || mutation.isPending) return;
    mutation.mutate({
      type: 'answer',
      attemptId: attempt.id,
      questionId: question.id,
      answer,
    });
  };

  const failedAction = mutation.variables;
  const actionError =
    mutation.isError &&
    (failedAction?.type === 'start' ||
      !attempt ||
      (failedAction?.attemptId === attempt.id &&
        failedAction.questionId === question?.id))
      ? getAttemptError(mutation.error, failedAction?.type)
      : undefined;
  if (!testId || (isMissing && (!attemptId || isAttemptMissing))) {
    return (
      <ResourceUnavailable text="Тест не найден" to={SLUG.RESOURCES_TESTS} />
    );
  }

  if (!hasDetails) {
    const request = isMissing ? attemptQuery : testQuery;
    return (
      <div className={styles.root}>
        {request.isPending ? (
          <p role="status">Загружаем тест…</p>
        ) : (
          <>
            <h1 className={styles.title}>
              {isMissing
                ? 'Не удалось загрузить прохождение'
                : 'Не удалось загрузить тест'}
            </h1>
            <p role="alert">
              {getRequestErrorMessage(
                request.error,
                'Попробуйте загрузить ещё раз.',
              )}
            </p>
            <div className={styles.recovery}>
              <ButtonLink to={SLUG.RESOURCES_TESTS}>Все тесты</ButtonLink>
              <ButtonLink
                disabled={request.isFetching}
                variant="secondary"
                onClick={() => void request.refetch()}
              >
                Повторить загрузку
              </ButtonLink>
            </div>
          </>
        )}
      </div>
    );
  }

  if (isPassage && attempt && question) {
    const viewedQuestion = reviewedAnswer?.question ?? question;
    const previousIndex = (reviewIndex ?? attempt.answers.length) - 1;

    return (
      <TestQuestion
        answer={
          reviewedAnswer ?? (draftMatchesQuestion ? draft.answer : undefined)
        }
        error={reviewedAnswer ? undefined : actionError}
        isAnswered={!!reviewedAnswer}
        isSaving={mutation.isPending}
        key={viewedQuestion.id}
        question={viewedQuestion}
        questionCount={questionCount}
        onBack={() => {
          if (previousIndex < 0) {
            setReviewIndex(null);
            setAttemptOpen(false);
          } else {
            setReviewIndex(previousIndex);
          }
        }}
        onChange={(answer) => {
          if (reviewedAnswer) return;
          setTestDraft(userId, testId, {
            attemptId: attempt.id,
            questionId: question.id,
            answer,
          });
        }}
        onNext={() => {
          if (reviewIndex !== null && reviewedAnswer) {
            const nextIndex = reviewIndex + 1;
            setReviewIndex(
              nextIndex < attempt.answers.length ? nextIndex : null,
            );
          } else if (draftMatchesQuestion) {
            save(draft.answer);
          }
        }}
      />
    );
  }

  const externalUrl = getExternalUrl(test?.url);
  const isOpeningAttempt =
    mutation.isPending || (!!attemptId && attemptQuery.isPending);

  return (
    <article className={styles.root} aria-labelledby="test-title">
      <Breadcrumbs
        current={title ?? ''}
        items={[
          { label: 'Полезные материалы', to: SLUG.RESOURCES_ARTICLES },
          { label: 'Тесты', to: SLUG.RESOURCES_TESTS },
        ]}
      />
      <div className={styles.hero}>
        <div className={styles.intro}>
          <h1
            className={styles.title}
            id="test-title"
            ref={focusResult ? undefined : headingRef}
            tabIndex={-1}
          >
            {title}
          </h1>
          {test?.description && (
            <p className={styles.description}>{test.description}</p>
          )}
          {isArchived && <p>Тест убрали из каталога.</p>}
          <QuestionnaireMeta
            estimated_duration_minutes={test?.estimated_duration_minutes}
            questions_count={questionCount}
            textClassName={styles.infoText}
          />
          <div className={styles.actions}>
            {test?.type === 'Развлекательный' ? (
              externalUrl ? (
                <ButtonLink
                  className={styles.startButton}
                  href={externalUrl}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  Пройти тест на другом сайте
                </ButtonLink>
              ) : (
                <p>Ссылка для прохождения пока недоступна.</p>
              )
            ) : !userId ? (
              <ButtonLink
                className={styles.startButton}
                onClick={() => setLoginOpen(true)}
              >
                Войти, чтобы пройти тест
              </ButtonLink>
            ) : !isStudent ? (
              <p>Прохождение теста доступно обучающимся.</p>
            ) : progressError ? (
              <>
                <p role="alert">{progressError}</p>
                <ButtonLink
                  disabled={attemptQuery.isFetching}
                  variant="secondary"
                  onClick={() => {
                    mutation.reset();
                    void attemptQuery.refetch();
                  }}
                >
                  Повторить загрузку
                </ButtonLink>
              </>
            ) : (
              (!isArchived || question) && (
                <ButtonLink
                  className={styles.startButton}
                  disabled={isOpeningAttempt}
                  onClick={start}
                >
                  {isOpeningAttempt
                    ? 'Загружаем прохождение…'
                    : question
                      ? 'Продолжить тест'
                      : attempt?.completed_at
                        ? 'Пройти тест ещё раз'
                        : 'Пройти тест'}
                </ButtonLink>
              )
            )}
            {!progressError && actionError && <p role="alert">{actionError}</p>}
          </div>
        </div>
        <img
          className={styles.cover}
          alt=""
          src={test?.image ? getTestImageSrc(test.image) : cover}
          onError={({ currentTarget }) => {
            if (currentTarget.getAttribute('src') !== cover)
              currentTarget.src = cover;
          }}
        />
      </div>
      {attempt?.completed_at && (
        <TestResult
          attempt={attempt}
          headingRef={focusResult ? headingRef : undefined}
        />
      )}
      <ModalWindow
        isOpen={isLoginOpen && !userId}
        onClose={() => setLoginOpen(false)}
      />
    </article>
  );
};

export const Test = () => {
  const { id = '' } = useParams();
  const user = useAuth((state) => state.user);
  const isStudent = user?.roles.some((role) => role.code === 'user') ?? false;

  return (
    <TestContent
      isStudent={isStudent}
      key={`${user?.id ?? ''}:${id}`}
      testId={id}
      userId={user?.id ?? ''}
    />
  );
};
