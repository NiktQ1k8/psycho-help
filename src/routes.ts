import { index, layout, route } from '@react-router/dev/routes';
import type { RouteConfig } from '@react-router/dev/routes';

import { SLUG } from './shared/config/slug';

const cabinetRoutes = layout('app/router/PrivateRoutes.tsx', [
  route(
    SLUG.CABINET,
    'pages/personal-cabinet/ui/PersonalCabinet/PersonalCabinet.tsx',
  ),
  route(
    `${SLUG.CABINET_APPOINTMENT}/:id`,
    'pages/personal-cabinet/ui/PsychologistAppointmentPage/PsychologistAppointmentPage.tsx',
  ),
  route(
    `${SLUG.CABINET_MEDICAL_RECORD}/:id`,
    'pages/personal-cabinet/ui/MedicalRecordPage/MedicalRecordPage.tsx',
  ),
]);

export default [
  index('pages/main/ui/Main/Main.tsx'),
  route(SLUG.FAQ, 'pages/faq/ui/Faq/Faq.tsx'),
  route(SLUG.RESOURCES, 'pages/Resources/ui/Resources/Resources.tsx'),
  layout('app/router/AntdRoutes.tsx', [
    route(SLUG.LOGOUT, 'pages/Logout/Logout.tsx'),
    route(SLUG.RESET_PASSWORD, 'pages/ResetPassword/ResetPassword.tsx'),
    route(
      SLUG.PSYCHOLOGISTS,
      'pages/Psychologists/ui/Psychologists/Psychologists.tsx',
    ),
    route(
      `${SLUG.PSYCHOLOGISTS}/:id`,
      'pages/psychologist/ui/Psychologist/Psychologist.tsx',
    ),
    route(SLUG.NEWS, 'pages/News/ui/News/News.tsx'),
    route(`${SLUG.NEWS}/:id`, 'pages/NewsItem/ui/NewsItem/NewsItem.tsx'),
    route(`${SLUG.ARTICLE}/:id?`, 'pages/Article/Article.tsx'),
    layout('app/router/SessionRoutes.tsx', [
      route(`${SLUG.TEST}/:id?`, 'pages/test/ui/Test/Test.tsx'),
      route(`${SLUG.SURVEY}/:id?`, 'pages/survey/ui/Survey/Survey.tsx'),
      cabinetRoutes,
    ]),
  ]),
  route('*', 'app/router/components/NotFound/NotFound.tsx'),
] satisfies RouteConfig;
