import { useParams } from 'react-router';

import { useAuth } from '@/entities/auth/model/use-auth';
import { surveyMocks } from '@/entities/survey/model/mock';
import { AuthRequired } from '@/features/auth/ui/AuthRequired/AuthRequired';
import { ResourceUnavailable } from '@/features/resources/ui/ResourceUnavailable/ResourceUnavailable';
import { SLUG } from '@/shared/config/slug';
import { PageMetadata } from '@/shared/ui/PageMetadata/PageMetadata';

import { SurveyContent } from './components/SurveyContent/SurveyContent';

export default function Survey() {
  const { id } = useParams();
  const userId = useAuth((state) => state.user?.id);
  const survey = surveyMocks.find((item) => item.id === id);
  if (!survey || survey.questions.length === 0) {
    return (
      <ResourceUnavailable
        text={survey ? 'В опросе пока нет вопросов' : 'Опрос не найден'}
        to={SLUG.RESOURCES_SURVEYS}
      />
    );
  }

  return (
    <>
      <PageMetadata title={survey.title} />
      <AuthRequired fallbackTo={SLUG.RESOURCES_SURVEYS}>
        {userId && (
          <SurveyContent
            key={`${userId}:${survey.id}`}
            survey={survey}
            userId={userId}
          />
        )}
      </AuthRequired>
    </>
  );
}
