import { useEffect, useId, useRef, useState } from 'react';

import { getTestImageSrc } from '@/entities/test/api/tests';
import type { TTestAnswer, TTestQuestion } from '@/entities/test/types';
import { ButtonLink } from '@/shared/ui/ButtonLink/ButtonLink';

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
  questionCount = 0,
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
  let hint: string | undefined;
  if (isAnswered) {
    hint = 'Ответ сохранён';
  } else if (question.type === 'multiple_choice') {
    hint = 'Выберите один или несколько вариантов';
  }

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
        {questionCount > 0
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
              onError={() => setImageFailed(true)}
              src={getTestImageSrc(question.image)}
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
              maxLength={10_000}
              onChange={(event) => onChange({ answer: event.target.value })}
              placeholder="Напишите свой ответ"
              readOnly={isAnswered}
              required={!isAnswered}
              rows={4}
              value={text}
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
                  required={question.type === 'single_choice'}
                  type={
                    question.type === 'single_choice' ? 'radio' : 'checkbox'
                  }
                  value={option.id}
                />
                <span className={questionnaire.optionText}>{option.text}</span>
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
          onClick={onBack}
          variant="secondary"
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
