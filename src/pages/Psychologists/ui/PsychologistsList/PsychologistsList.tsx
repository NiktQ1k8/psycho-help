import type { TTherapist } from '@/entities/therapist/types';

import { PsychologistCard } from './components/PsychologistCard/PsychologistCard';

import styles from './PsychologistsList.module.scss';

interface IPsychologistsListProps {
  psychologists: TTherapist[];
}

export const PsychologistsList = ({
  psychologists,
}: IPsychologistsListProps) => {
  return (
    <section className={styles.root}>
      <h2 className={styles.title}>Выбрать специалиста</h2>
      {psychologists.length > 0 ? (
        <ul className={styles.list} role="list">
          {psychologists.map((psychologist) => (
            <li key={psychologist.id}>
              <PsychologistCard psychologist={psychologist} />
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.empty} role="status">
          В списке пока нет психологов.
        </p>
      )}
    </section>
  );
};
