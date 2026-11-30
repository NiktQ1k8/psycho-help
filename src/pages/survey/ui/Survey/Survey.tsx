import { useParams } from 'react-router-dom';

import { useAuth } from '@/entities/auth/model/use-auth';
import { surveyMocks } from '@/entities/survey/model/mock';
import { AuthRequired } from '@/features/auth/ui/AuthRequired/AuthRequired';
import { ResourceUnavailable } from '@/features/resources/ui/ResourceUnavailable/ResourceUnavailable';
import { SLUG } from '@/shared/config/slug';
import { usePageTitle } from '@/shared/hooks/use-page-title';

import { SurveyContent } from './components/SurveyContent/SurveyContent';

export const Survey = () => {
  const { id } = useParams();
  const userId = useAuth((state) => state.user?.id);
  const survey = surveyMocks.find((item) => item.id === id);
  usePageTitle(survey?.title ?? 'Опрос');

  if (!survey || survey.questions.length === 0) {
    return (
      <ResourceUnavailable
        text={survey ? 'В опросе пока нет вопросов' : 'Опрос не найден'}
        to={SLUG.RESOURCES_SURVEYS}
      />
    );
  }

  return (
    <AuthRequired fallbackTo={SLUG.RESOURCES_SURVEYS}>
      {userId && (
        <SurveyContent
          key={`${userId}:${survey.id}`}
          survey={survey}
          userId={userId}
        />
      )}
    </AuthRequired>
  );
};
