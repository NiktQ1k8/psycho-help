import type { Ref } from 'react';

import type { TMockTestResult } from '@/entities/test/model/mock';
import cover from '@/shared/assets/images/resources/test-cover.png';
import { SLUG } from '@/shared/config/slug';
import { ButtonLink } from '@/shared/ui/ButtonLink/ButtonLink';

import styles from './TestResult.module.scss';

interface ITestResultProps {
  title: string;
  results: TMockTestResult[];
  error?: string;
  headingRef: Ref<HTMLHeadingElement>;
  onRestart: () => void;
}

export const TestResult = ({
  title,
  results,
  error,
  headingRef,
  onRestart,
}: ITestResultProps) => (
  <section className={styles.root} aria-labelledby="test-title">
    <h1 className={styles.title} id="test-title" ref={headingRef} tabIndex={-1}>
      {title}
    </h1>
    <img className={styles.cover} alt="" src={cover} />
    <div className={styles.results}>
      <p className={styles.description}>
        Описания результатов сгенерированы ИИ и не являются медицинской
        рекомендацией.
      </p>
      {results.map((result) => (
        <div key={result.id}>
          <h2 className={styles.resultTitle}>{result.title}</h2>
          <p className={styles.description}>{result.description}</p>
        </div>
      ))}
    </div>
    {error && <p role="alert">{error}</p>}
    <div className={styles.actions}>
      <ButtonLink
        className={styles.action}
        onClick={onRestart}
        variant="secondary"
      >
        Пройти тест снова
      </ButtonLink>
      <ButtonLink
        className={styles.action}
        to={SLUG.RESOURCES_TESTS}
        variant="secondary"
      >
        Другие тесты
      </ButtonLink>
    </div>
  </section>
);
