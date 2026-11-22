import { useEffect, useId, useRef, useState } from 'react';

import { getTestImageSrc } from '@/entities/test/api/tests';
import type { TTestAnswer, TTestQuestion } from '@/entities/test/types';
import { ButtonLink } from '@/shared/ui/button-link/ButtonLink';

import questionnaire from '@/features/resource-questionnaire/ui/Questionnaire/Questionnaire.module.scss';

interface ITestQuestionProps {
  question: TTestQuestion;
  questionCount?: number;
  answer?: TTestAnswer;
  error?: string;
  isAnswered: boolean;
  isSaving: boolean;
  onBack: () => void;
  onChange: (answer: TTestAnswer) => void;
  onNext: () => void;
}

export const TestQuestion = ({
  question,
  questionCount,
  answer,
  error,
  isAnswered,
  isSaving,
  onBack,
  onChange,
  onNext,
}: ITestQuestionProps) => {
  const name = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [imageFailed, setImageFailed] = useState(false);
  const text = answer && 'answer' in answer ? answer.answer : '';
  const selected = answer && 'option_ids' in answer ? answer.option_ids : [];
  const canContinue =
    isAnswered ||
    (question.type === 'text' ? !!text.trim() : selected.length > 0);
  const hint = isAnswered
    ? 'Ответ сохранён'
    : question.type === 'multiple_choice'
      ? 'Выберите один или несколько вариантов'
      : undefined;

  useEffect(() => {
    headingRef.current?.focus();
  }, [question.id]);

  return (
    <form
      className={questionnaire.root}
      aria-labelledby={`${name}-question`}
      onSubmit={(event) => {
        event.preventDefault();
        if (canContinue && !isSaving) onNext();
      }}
    >
      <span className={questionnaire.counter} id={`${name}-counter`}>
        {questionCount
          ? `${question.position} из ${questionCount}`
          : `Вопрос ${question.position}`}
      </span>
      <fieldset
        className={questionnaire.fieldset}
        aria-describedby={hint ? `${name}-hint` : undefined}
        disabled={isSaving}
      >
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
        {question.image &&
          (imageFailed ? (
            <p role="status">Не удалось загрузить изображение к вопросу.</p>
          ) : (
            <img
              className={questionnaire.image}
              alt="Иллюстрация к вопросу"
              src={getTestImageSrc(question.image)}
              onError={() => setImageFailed(true)}
            />
          ))}
        {hint && (
          <p className={questionnaire.hint} id={`${name}-hint`}>
            {hint}
          </p>
        )}
        {question.type === 'text' ? (
          <label>
            <span className={questionnaire.customAnswer}>Ваш ответ</span>
            <textarea
              className={questionnaire.textarea}
              maxLength={10000}
              placeholder="Напишите свой ответ"
              readOnly={isAnswered}
              required={!isAnswered}
              rows={4}
              value={text}
              onChange={(event) => onChange({ answer: event.target.value })}
            />
          </label>
        ) : (
          <div className={questionnaire.options}>
            {question.options.map((option) => (
              <label className={questionnaire.option} key={option.id}>
                <input
                  className={questionnaire.input}
                  checked={selected.includes(option.id)}
                  disabled={isAnswered}
                  name={name}
                  required={question.type === 'single_choice'}
                  type={
                    question.type === 'single_choice' ? 'radio' : 'checkbox'
                  }
                  value={option.id}
                  onChange={(event) => {
                    if (question.type === 'single_choice') {
                      onChange({ option_ids: [option.id] });
                      return;
                    }
                    const ids = event.target.checked
                      ? [...selected, option.id]
                      : selected.filter((id) => id !== option.id);
                    onChange({ option_ids: ids });
                  }}
                />
                <span>{option.text}</span>
              </label>
            ))}
          </div>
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
            question.position === 1
              ? 'Назад к описанию теста'
              : 'Назад к предыдущему вопросу'
          }
          disabled={isSaving}
          variant="secondary"
          onClick={onBack}
        >
          Назад
        </ButtonLink>
        <ButtonLink
          className={questionnaire.button}
          disabled={!canContinue || isSaving}
          type="submit"
        >
          {isSaving ? 'Ждите…' : 'Далее'}
        </ButtonLink>
      </div>
    </form>
  );
};
