import { useQuery } from '@tanstack/react-query';
import { Result } from 'antd';

import { therapistQueries } from '@/entities/therapist/queries';
import { getRequestErrorMessage } from '@/shared/api/errors';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { ButtonLink } from '@/shared/ui/button-link/ButtonLink';
import { Loader } from '@/shared/ui/loader/loader';

import { PsychologistsHero } from '../PsychologistsHero/PsychologistsHero';
import { PsychologistsList } from '../PsychologistsList/PsychologistsList';

export const Psychologists = () => {
  const query = useQuery(therapistQueries.list());
  usePageTitle('Психологи');

  return (
    <>
      <PsychologistsHero />
      {query.data ? (
        <PsychologistsList psychologists={query.data} />
      ) : query.isPending ? (
        <Loader />
      ) : (
        <Result
          extra={
            <ButtonLink
              disabled={query.isFetching}
              onClick={() => void query.refetch()}
            >
              Повторить загрузку
            </ButtonLink>
          }
          status="error"
          subTitle={getRequestErrorMessage(
            query.error,
            'Попробуйте загрузить список ещё раз.',
          )}
          title="Не удалось загрузить список психологов"
        />
      )}
    </>
  );
};
