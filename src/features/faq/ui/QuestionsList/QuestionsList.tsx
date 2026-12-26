import { useId } from 'react';

import { Question } from './components/Question/Question';

import styles from './QuestionsList.module.scss';

export const QuestionsList = ({
  questions,
}: {
  questions: { id: number; ask: string; answer: string }[];
}) => {
  const groupName = useId();

  return (
    <div className={styles.wrapper}>
      {questions.map(({ id, ask, answer }) => (
        <Question answer={answer} ask={ask} groupName={groupName} key={id} />
      ))}
    </div>
  );
};
