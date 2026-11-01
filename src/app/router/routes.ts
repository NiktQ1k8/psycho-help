import { type ComponentType, lazy } from 'react';

import { SLUG } from '@/shared/config/slug';

const Logout = lazy(() =>
  import('@/pages/Logout/Logout').then((module) => ({
    default: module.Logout,
  })),
);
const ResetPassword = lazy(() =>
  import('@/pages/ResetPassword/ResetPassword').then((module) => ({
    default: module.ResetPassword,
  })),
);
const Psychologists = lazy(() =>
  import('@/pages/Psychologists/ui/Psychologists/Psychologists').then(
    (module) => ({
      default: module.Psychologists,
    }),
  ),
);
const Psychologist = lazy(() =>
  import('@/pages/Psychologist/ui/Psychologist/Psychologist').then(
    (module) => ({
      default: module.Psychologist,
    }),
  ),
);
const Main = lazy(() =>
  import('@/pages/Main/ui/Main/Main').then((module) => ({
    default: module.Main,
  })),
);
const News = lazy(() =>
  import('@/pages/News/ui/News/News').then((module) => ({
    default: module.News,
  })),
);
const NewsItem = lazy(() =>
  import('@/pages/NewsItem/ui/NewsItem/NewsItem').then((module) => ({
    default: module.NewsItem,
  })),
);
const Resources = lazy(() =>
  import('@/pages/Resources/ui/Resources/Resources').then((module) => ({
    default: module.Resources,
  })),
);
const Article = lazy(() =>
  import('@/pages/Article/Article').then((module) => ({
    default: module.Article,
  })),
);
const Test = lazy(() =>
  import('@/pages/Test/ui/Test/Test').then((module) => ({
    default: module.Test,
  })),
);
const Survey = lazy(() =>
  import('@/pages/Survey/ui/Survey/Survey').then((module) => ({
    default: module.Survey,
  })),
);
const FaqPage = lazy(() =>
  import('@/pages/faq-page/faq-page').then((module) => ({
    default: module.FaqPage,
  })),
);
const PersonalCabinet = lazy(() =>
  import('@/pages/PersonalCabinet/ui/PersonalCabinet/PersonalCabinet').then(
    (module) => ({ default: module.PersonalCabinet }),
  ),
);
const PsychologistAppointmentPage = lazy(() =>
  import('@/pages/PersonalCabinet/ui/PsychologistAppointmentPage/PsychologistAppointmentPage').then(
    (module) => ({ default: module.PsychologistAppointmentPage }),
  ),
);
const MedicalRecordPage = lazy(() =>
  import('@/pages/PersonalCabinet/ui/MedicalRecordPage/MedicalRecordPage').then(
    (module) => ({ default: module.MedicalRecordPage }),
  ),
);

interface IRoutePath {
  path: string;
  Component: ComponentType;
  navText?: string;
  authOnly?: boolean;
}

// Порядок маршрутов определяет порядок ссылок в шапке
export const routes: IRoutePath[] = [
  { path: SLUG.LOGOUT, Component: Logout },
  { path: SLUG.RESET_PASSWORD, Component: ResetPassword },
  {
    path: SLUG.MAIN,
    Component: Main,
    navText: 'Главная',
  },
  {
    path: SLUG.PSYCHOLOGISTS,
    Component: Psychologists,
    navText: 'Психологи',
  },
  {
    path: `${SLUG.PSYCHOLOGISTS}/:id`,
    Component: Psychologist,
  },
  {
    path: SLUG.NEWS,
    Component: News,
    navText: 'Новости',
  },
  {
    path: `${SLUG.NEWS}/:id`,
    Component: NewsItem,
  },
  {
    path: SLUG.RESOURCES,
    Component: Resources,
    navText: 'Полезные материалы',
  },
  {
    path: `${SLUG.ARTICLE}/:id?`,
    Component: Article,
  },
  {
    path: `${SLUG.TEST}/:id?`,
    Component: Test,
  },
  {
    path: `${SLUG.SURVEY}/:id?`,
    Component: Survey,
  },
  {
    path: SLUG.FAQ,
    Component: FaqPage,
    navText: 'FAQ',
  },
  {
    path: SLUG.CABINET,
    Component: PersonalCabinet,
    authOnly: true,
  },
  {
    path: `${SLUG.CABINET_APPOINTMENT}/:id`,
    Component: PsychologistAppointmentPage,
    authOnly: true,
  },
  {
    path: `${SLUG.CABINET_MEDICAL_RECORD}/:id`,
    Component: MedicalRecordPage,
    authOnly: true,
  },
];

export const navPages = routes.filter(
  (route): route is IRoutePath & { navText: string } => !!route.navText,
);
