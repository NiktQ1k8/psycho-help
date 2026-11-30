import { useState } from 'react';

import { Question } from './components/Question/Question';

import styles from './QuestionsList.module.scss';

export const QuestionsList = ({
  questions,
}: {
  questions: { id: number; ask: string; answer: string }[];
}) => {
  const [openId, setOpenId] = useState<number | null>(null);

  function handleToggle(id: number) {
    setOpenId((prev) => (prev === id ? null : id));
  }
  return (
    <div className={styles.wrapper}>
      {questions.map((questionObj) => (
        <Question
          answer={questionObj.answer}
          ask={questionObj.ask}
          id={questionObj.id}
          isActive={openId === questionObj.id}
          key={questionObj.id}
          onToggle={handleToggle}
        />
      ))}
    </div>
  );
};
