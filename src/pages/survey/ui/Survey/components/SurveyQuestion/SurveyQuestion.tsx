import { useEffect, useId, useRef, useState } from 'react';
import type { SubmitEvent } from 'react';

import type { TSurveyQuestion } from '@/entities/survey/types';
import type { TQuestionnaireDraft } from '@/features/resource-questionnaire/model/attempts';
import { ResourceUnavailable } from '@/features/resources/ui/ResourceUnavailable/ResourceUnavailable';
import { SLUG } from '@/shared/config/slug';
import { ButtonLink } from '@/shared/ui/ButtonLink/ButtonLink';

import questionnaire from '@/features/resource-questionnaire/ui/Questionnaire/Questionnaire.module.scss';

interface ISurveyQuestionProps {
  questions: TSurveyQuestion[];
  draft?: TQuestionnaireDraft;
  onDraftChange: (draft: TQuestionnaireDraft) => void;
  onFinish: () => void;
  onBack: () => void;
}

const MAX_ANSWER_LENGTH = 5000;
const emptyDraft: TQuestionnaireDraft = { questionIndex: 0, answers: {} };

export const SurveyQuestion = ({
  questions,
  draft = emptyDraft,
  onDraftChange,
  onFinish,
  onBack,
}: ISurveyQuestionProps) => {
  const name = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [error, setError] = useState('');
  const savedIndex = Number.isInteger(draft.questionIndex)
    ? draft.questionIndex
    : 0;
  const questionIndex = Math.max(0, Math.min(savedIndex, questions.length - 1));
  const question = questions[questionIndex];
  const questionId = question?.id;

  useEffect(() => {
    if (questionId !== undefined) headingRef.current?.focus();
  }, [questionId]);

  if (!question) {
    return (
      <ResourceUnavailable
        text="В опросе пока нет вопросов"
        to={SLUG.RESOURCES_SURVEYS}
      />
    );
  }

  const answer = draft.answers[question.id];
  const getAnswerValue = (item: TSurveyQuestion) => {
    const savedAnswer = draft.answers[item.id];
    const value = savedAnswer?.optionId
      ? item.options.find(({ id }) => id === savedAnswer.optionId)?.text
      : savedAnswer?.text;
    return value?.trim() ?? '';
  };
  const isCustom =
    question.options.length === 0 || (answer != null && !answer.optionId);
  const isLastQuestion = questionIndex === questions.length - 1;
  const canContinue = !!getAnswerValue(question);

  const changeAnswer = (patch: TQuestionnaireDraft['answers'][string]) => {
    setError('');
    onDraftChange({
      ...draft,
      answers: { ...draft.answers, [question.id]: { ...answer, ...patch } },
    });
  };

  const goToQuestion = (index: number) => {
    setError('');
    onDraftChange({ ...draft, questionIndex: index });
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canContinue) return;
    if (!isLastQuestion) {
      goToQuestion(questionIndex + 1);
      return;
    }
    const invalidIndex = questions.findIndex((item) => {
      const value = getAnswerValue(item);
      return !value || value.length > MAX_ANSWER_LENGTH;
    });
    const invalidQuestion = questions[invalidIndex];
    if (invalidQuestion) {
      goToQuestion(invalidIndex);
      setError(
        getAnswerValue(invalidQuestion)
          ? `Сократите ответ до ${MAX_ANSWER_LENGTH} символов.`
          : 'Ответьте на этот вопрос, чтобы завершить опрос.',
      );
      return;
    }
    onFinish();
  };

  return (
    <form
      className={questionnaire.root}
      aria-labelledby={`${name}-question`}
      onSubmit={handleSubmit}
    >
      <span className={questionnaire.counter} id={`${name}-counter`}>
        {questionIndex + 1} из {questions.length}
      </span>
      <fieldset className={questionnaire.fieldset}>
        <legend>
          <h1
            className={questionnaire.title}
            aria-describedby={`${name}-counter`}
            id={`${name}-question`}
            ref={headingRef}
            tabIndex={-1}
          >
            {question.text}
          </h1>
        </legend>
        <div className={questionnaire.options}>
          {question.options.map((option) => (
            <label className={questionnaire.option} key={option.id}>
              <input
                className={questionnaire.input}
                checked={!isCustom && answer?.optionId === option.id}
                name={name}
                onChange={() => changeAnswer({ optionId: option.id })}
                required
                type="radio"
                value={option.id}
              />
              <span className={questionnaire.optionText}>{option.text}</span>
            </label>
          ))}
          {question.options.length > 0 && (
            <label className={questionnaire.option}>
              <input
                className={questionnaire.input}
                checked={isCustom}
                name={name}
                onChange={() => changeAnswer({ optionId: undefined })}
                required
                type="radio"
                value="other"
              />
              <span className={questionnaire.optionText}>Другое</span>
            </label>
          )}
        </div>
        {isCustom && (
          <label>
            <span className={questionnaire.customAnswer}>Ваш ответ</span>
            <textarea
              className={questionnaire.textarea}
              key={question.id}
              maxLength={MAX_ANSWER_LENGTH}
              onChange={(event) =>
                changeAnswer({ optionId: undefined, text: event.target.value })
              }
              placeholder="Напишите, что вы думаете"
              required
              rows={4}
              value={answer?.text ?? ''}
            />
          </label>
        )}
      </fieldset>
      {error && (
        <p className={questionnaire.error} role="alert">
          {error}
        </p>
      )}
      <div className={questionnaire.buttons}>
        <ButtonLink
          className={questionnaire.button}
          aria-label={
            questionIndex === 0
              ? 'Назад к опросам'
              : 'Назад к предыдущему вопросу'
          }
          onClick={() =>
            questionIndex === 0 ? onBack() : goToQuestion(questionIndex - 1)
          }
          variant="secondary"
        >
          Назад
        </ButtonLink>
        <ButtonLink
          className={questionnaire.button}
          disabled={!canContinue}
          type="submit"
        >
          Далее
        </ButtonLink>
      </div>
    </form>
  );
};
