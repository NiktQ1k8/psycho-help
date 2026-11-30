import { Link } from 'react-router-dom';

import type { TNews } from '@/entities/news/types';
import { SLUG } from '@/shared/config/slug';
import { moscowDate } from '@/shared/lib/date-time';
import { getImageSrc } from '@/shared/lib/get-image-src';

import link from './assets/link.svg';

import styles from './NewsCard.module.scss';

interface INewsCardProps {
  news: TNews;
}

export const NewsCard = ({ news }: INewsCardProps) => {
  const image = news.images?.find(Boolean);

  return (
    <article className={styles.article}>
      <Link
        className={styles.link}
        aria-label={news.title}
        to={`${SLUG.NEWS}/${encodeURIComponent(news.id)}`}
      >
        {image && (
          <div className={styles.imageWrapper}>
            <img
              className={styles.image}
              alt=""
              decoding="async"
              loading="lazy"
              src={getImageSrc(image)}
            />
          </div>
        )}
        <div className={styles.header}>
          {news.type && <span className={styles.type}>{news.type}</span>}
          {news.date && (
            <time className={styles.date} dateTime={news.date}>
              {moscowDate(news.date).toFormat('dd.MM.yyyy')}
            </time>
          )}
        </div>
        <h2 className={styles.title}>{news.title}</h2>
        <img className={styles.icon} alt="" height={25} src={link} width={25} />
      </Link>
    </article>
  );
};
