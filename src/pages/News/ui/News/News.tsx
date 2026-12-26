import { useQuery } from '@tanstack/react-query';
import { Result } from 'antd';

import { newsQueries } from '@/entities/news/api/queries';
import { ButtonLink } from '@/shared/ui/ButtonLink/ButtonLink';
import { Loader } from '@/shared/ui/Loader/Loader';
import { PageMetadata } from '@/shared/ui/PageMetadata/PageMetadata';

import { NewsBanner } from '../NewsBanner/NewsBanner';
import { NewsHero } from '../NewsHero/NewsHero';
import { NewsList } from '../NewsList/NewsList';

import styles from './News.module.scss';

export default function News() {
  const {
    data: news,
    isPending,
    isError,
    isFetching,
    refetch,
  } = useQuery(newsQueries.list());

  let content;
  if (isPending) {
    content = (
      <div role="status">
        <Loader inline />
      </div>
    );
  } else if (isError && !news) {
    content = (
      <div role="alert">
        <Result
          extra={
            <div className={styles.actions}>
              <ButtonLink
                disabled={isFetching}
                onClick={() => {
                  void refetch();
                }}
              >
                Попробовать снова
              </ButtonLink>
            </div>
          }
          status="error"
          title="Не удалось загрузить новости"
        />
      </div>
    );
  } else {
    content = (
      <>
        {isError && (
          <p role="alert">
            Не удалось обновить новости. Показаны ранее загруженные данные.
          </p>
        )}
        <NewsList news={news} />
      </>
    );
  }

  return (
    <div className={styles.news}>
      <PageMetadata title="Новости" />
      <NewsHero />
      <div className={styles.listWrapper}>
        <section className={styles.listContent} aria-label="Список новостей">
          {content}
        </section>
        <NewsBanner />
      </div>
    </div>
  );
}
