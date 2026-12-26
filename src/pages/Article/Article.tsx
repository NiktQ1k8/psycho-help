import { LeftOutlined } from '@ant-design/icons';
import { useParams } from 'react-router';

import { articleMocks } from '@/entities/article/model/mock';
import { ResourceUnavailable } from '@/features/resources/ui/ResourceUnavailable/ResourceUnavailable';
import { SLUG } from '@/shared/config/slug';
import { moscowDate } from '@/shared/lib/date-time';
import { BackButton } from '@/shared/ui/BackButton/BackButton';
import { ButtonLink } from '@/shared/ui/ButtonLink/ButtonLink';
import { PageMetadata } from '@/shared/ui/PageMetadata/PageMetadata';
import { SanitizedHtml } from '@/shared/ui/SanitizedHtml/SanitizedHtml';

import styles from './Article.module.scss';

export default function Article() {
  const { id } = useParams();
  const article = articleMocks.find((item) => item.id === id);

  if (!article) {
    return (
      <ResourceUnavailable
        text="Статья не найдена"
        to={SLUG.RESOURCES_ARTICLES}
      />
    );
  }

  return (
    <article className={styles.wrapper} aria-labelledby="article-title">
      <PageMetadata title={article.title} />
      <div>
        <div className={styles.top}>
          <BackButton
            className={styles.backButton}
            text="Полезные материалы"
            to={SLUG.RESOURCES_ARTICLES}
          />

          <div className={styles.info}>
            {article.date && (
              <time dateTime={article.date}>
                {moscowDate(article.date).toFormat('dd.MM.yyyy')}
              </time>
            )}
            {article.author && <p>{article.author}</p>}
          </div>
        </div>
        <h1 className={styles.title} id="article-title">
          {article.title}
        </h1>
      </div>
      <SanitizedHtml className={styles.content} html={article.text} />

      <ButtonLink
        className={styles.bottomBtn}
        icon={<LeftOutlined aria-hidden />}
        to={SLUG.RESOURCES_ARTICLES}
        variant="secondary"
      >
        Другие статьи
      </ButtonLink>
    </article>
  );
}
