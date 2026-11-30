import { useQuery } from '@tanstack/react-query';
import { Result } from 'antd';

import { therapistQueries } from '@/entities/therapist/queries';
import { getRequestErrorMessage } from '@/shared/api/errors';
import { usePageTitle } from '@/shared/hooks/use-page-title';
import { ButtonLink } from '@/shared/ui/ButtonLink/ButtonLink';
import { Loader } from '@/shared/ui/Loader/Loader';

import { PsychologistsHero } from '../PsychologistsHero/PsychologistsHero';
import { PsychologistsList } from '../PsychologistsList/PsychologistsList';

export const Psychologists = () => {
  const query = useQuery(therapistQueries.list());
  usePageTitle('Психологи');

  let content;
  if (query.data) {
    content = <PsychologistsList psychologists={query.data} />;
  } else if (query.isPending) {
    content = <Loader />;
  } else {
    content = (
      <Result
        extra={
          <ButtonLink
            disabled={query.isFetching}
            onClick={() => {
              void query.refetch();
            }}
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
    );
  }

  return (
    <>
      <PsychologistsHero />
      {content}
    </>
  );
};
