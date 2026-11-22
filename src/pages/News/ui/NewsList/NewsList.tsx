import type { TNews } from '@/entities/news/types';

import { NewsCard } from './components/NewsCard/NewsCard';

import styles from './NewsList.module.scss';

interface INewsListProps {
  news: TNews[];
}

export const NewsList = ({ news }: INewsListProps) => {
  if (news.length === 0) {
    return <p role="status">Новостей пока нет.</p>;
  }

  return (
    <ul className={styles.list} role="list">
      {news.map((newsItem) => (
        <li key={newsItem.id}>
          <NewsCard news={newsItem} />
        </li>
      ))}
    </ul>
  );
};
