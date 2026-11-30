import { App } from 'antd';
import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

import type { TSurveyDetail } from '@/entities/survey/types';
import {
  getResourceAttempts,
  useResourceAttempts,
} from '@/features/resource-questionnaire/model/attempts';
import { SLUG } from '@/shared/config/slug';

import { SurveyQuestion } from '../SurveyQuestion/SurveyQuestion';

interface ISurveyContentProps {
  survey: TSurveyDetail;
  userId: string;
}

export const SurveyContent = ({ survey, userId }: ISurveyContentProps) => {
  const navigate = useNavigate();
  const { message } = App.useApp();
  const notifyOnOpen = useRef(
    getResourceAttempts().users[userId]?.surveys[survey.id] ??
      survey.is_completed,
  );
  const draftKey = `survey:${survey.id}`;
  const draft = useResourceAttempts(
    (state) => state.users[userId]?.drafts[draftKey],
  );
  const { setDraft, completeSurvey } = getResourceAttempts();

  useEffect(() => {
    if (notifyOnOpen.current) {
      notifyOnOpen.current = false;
      void message.info(
        'Вы уже проходили этот опрос. При желании можно пройти его снова.',
        6,
      );
    }
  }, [message]);

  const finishSurvey = () => {
    completeSurvey(userId, survey.id);
    navigate(SLUG.RESOURCES_SURVEYS);
    void message.success('Спасибо за участие! Опрос завершён.');
  };

  return (
    <SurveyQuestion
      draft={draft}
      onBack={() => navigate(SLUG.RESOURCES_SURVEYS)}
      onDraftChange={(next) => setDraft(userId, draftKey, next)}
      onFinish={finishSurvey}
      questions={survey.questions}
    />
  );
};
