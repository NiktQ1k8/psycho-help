import { useEffect } from 'react';
import { useSearchParams } from 'react-router';

import { SLUG } from '@/shared/config/slug';
import { optionalSessionStorage } from '@/shared/lib/session-storage';
import { PageMetadata } from '@/shared/ui/PageMetadata/PageMetadata';

import {
  ResourceEntities,
  RESOURCES_ENTITY_STORAGE_KEY,
  type TResourceEntity,
} from '../../model/entities';
import { ArticlesList } from '../ArticlesList/ArticlesList';
import { ResourcesHero } from '../ResourcesHero/ResourcesHero';
import { type ITab, ResourcesTabs } from '../ResourcesTabs/ResourcesTabs';
import { SurveysList } from '../SurveysList/SurveysList';
import { TestsList } from '../TestsList/TestsList';

import styles from './Resources.module.scss';

const TABS: ITab[] = [
  {
    id: ResourceEntities.ARTICLES,
    to: SLUG.RESOURCES_ARTICLES,
    content: <ArticlesList />,
    label: 'Статьи',
  },
  {
    id: ResourceEntities.TESTS,
    to: SLUG.RESOURCES_TESTS,
    content: <TestsList />,
    label: 'Тесты',
  },
  {
    id: ResourceEntities.SURVEYS,
    to: SLUG.RESOURCES_SURVEYS,
    content: <SurveysList />,
    label: 'Опросы',
  },
];

const isValidEntity = (value: string | null): value is TResourceEntity =>
  !!value && (Object.values(ResourceEntities) as string[]).includes(value);

const getSavedEntity = (): TResourceEntity => {
  const savedEntity = optionalSessionStorage.getItem(
    RESOURCES_ENTITY_STORAGE_KEY,
  );
  return isValidEntity(savedEntity) ? savedEntity : ResourceEntities.ARTICLES;
};

export default function Resources() {
  const [searchParams, setSearchParams] = useSearchParams();

  const entityParam = searchParams.get('entity');
  const activeTabId = isValidEntity(entityParam)
    ? entityParam
    : getSavedEntity();

  useEffect(() => {
    if (isValidEntity(entityParam)) {
      optionalSessionStorage.setItem(RESOURCES_ENTITY_STORAGE_KEY, entityParam);
    } else {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.set('entity', activeTabId);
      setSearchParams(nextParams, { replace: true });
    }
  }, [activeTabId, entityParam, searchParams, setSearchParams]);

  return (
    <section className={styles.wrapper} aria-labelledby="resources-title">
      <PageMetadata title="Полезные материалы" />
      <ResourcesHero />

      <ResourcesTabs activeTabId={activeTabId} tabs={TABS} />
    </section>
  );
}
