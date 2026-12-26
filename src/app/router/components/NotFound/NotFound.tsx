import { SLUG } from '@/shared/config/slug';
import { ButtonLink } from '@/shared/ui/ButtonLink/ButtonLink';
import { PageMetadata } from '@/shared/ui/PageMetadata/PageMetadata';

import styles from './NotFound.module.scss';

export default function NotFound() {
  return (
    <section className={styles.content}>
      <PageMetadata
        description="Проверьте адрес или вернитесь на главную."
        noIndex
        title="Страница не найдена"
      />
      <h1 className={styles.title}>Страница не найдена</h1>
      <p>Проверьте адрес или вернитесь на главную.</p>
      <ButtonLink to={SLUG.MAIN}>На главную</ButtonLink>
    </section>
  );
}
