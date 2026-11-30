import { useParams } from 'react-router-dom';

import { useAuth } from '@/entities/auth/model/use-auth';
import { mockTest } from '@/entities/test/model/mock';
import { ResourceUnavailable } from '@/features/resources/ui/ResourceUnavailable/ResourceUnavailable';
import { SLUG } from '@/shared/config/slug';

import { TestContent } from './components/TestContent/TestContent';

export const Test = () => {
  const { id } = useParams();
  const userId = useAuth((state) => state.user?.id);

  if (id !== mockTest.id) {
    return (
      <ResourceUnavailable text="Тест недоступен" to={SLUG.RESOURCES_TESTS} />
    );
  }

  return (
    <TestContent key={userId ? `user:${userId}` : 'guest'} userId={userId} />
  );
};
