import { mockTest } from '@/entities/test/model/mock';

import { TestCard } from './components/TestCard/TestCard';

import styles from './TestsList.module.scss';

export const TestsList = () => (
  <div className={styles.root}>
    <ul className={styles.list} aria-label="Тесты" role="list">
      <li className={styles.item}>
        <TestCard test={mockTest} />
      </li>
    </ul>
  </div>
);
