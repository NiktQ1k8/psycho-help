import type { TSurveyDetail } from '../types';

type TSurveyDefinition = Pick<
  TSurveyDetail,
  'id' | 'title' | 'description' | 'estimated_duration_minutes' | 'created_at'
> & {
  questions: { id: string; text: string; options?: string[] }[];
};

const definitions: TSurveyDefinition[] = [
  {
    id: '4c030226-bf78-46db-b9d4-922a009a86fd',
    title: 'Учёба и отдых',
    created_at: '2026-11-22T00:00:00+03:00',
    description:
      'Вспомните, когда вам проще сделать перерыв, и выберите один вариант для ближайшей учебной недели.',
    estimated_duration_minutes: 2,
    questions: [
      {
        id: 'when',
        text: 'Когда вам удобнее сделать небольшой перерыв?',
        options: ['До первой пары', 'Между парами', 'После занятий', 'Вечером'],
      },
      {
        id: 'obstacle',
        text: 'Что чаще всего мешает вам сделать перерыв?',
        options: [
          'Плотное расписание',
          'Срочные задания',
          'Долгая дорога',
          'Обычно получается сделать перерыв',
        ],
      },
      {
        id: 'plan',
        text: 'Какой перерыв вы хотели бы запланировать на ближайшую неделю?',
      },
    ],
  },
  {
    id: 'f2545266-24a4-4085-8352-c4bf1ec0419e',
    title: 'Поддержка в университете',
    created_at: '2026-11-15T00:00:00+03:00',
    description:
      'Подумайте, когда вам нужна помощь и к кому было бы удобно обратиться.',
    estimated_duration_minutes: 3,
    questions: [
      {
        id: 'situation',
        text: 'В какой ситуации вам сейчас было бы полезно попросить помощи?',
        options: [
          'Когда непонятно учебное задание',
          'Когда трудно разобраться с расписанием',
          'Когда хочется с кем-то поговорить',
          'Сейчас помощь не нужна',
        ],
      },
      {
        id: 'contact',
        text: 'К кому вам было бы проще обратиться?',
        options: [
          'К одногруппнику',
          'К преподавателю или куратору',
          'К психологу',
          'Пока не знаю',
        ],
      },
      {
        id: 'first-step',
        text: 'Какой первый шаг помог бы вам обратиться за поддержкой?',
      },
      {
        id: 'channel',
        text: 'Как вам удобнее связаться с тем, к кому вы хотите обратиться?',
        options: [
          'Написать сообщение',
          'Позвонить',
          'Поговорить лично',
          'Пока не знаю',
        ],
      },
    ],
  },
  {
    id: '368b553c-cd02-4b18-9082-bc99876388c9',
    title: 'Подготовка к встрече с психологом',
    created_at: '2026-11-08T00:00:00+03:00',
    description:
      'Сформулируйте для себя тему разговора и вопросы, которые хочется задать на встрече.',
    estimated_duration_minutes: 3,
    questions: [
      {
        id: 'topic',
        text: 'О чём вам было бы полезнее поговорить в первую очередь?',
        options: [
          'Об учёбе и нагрузке',
          'Об отношениях с окружающими',
          'О планах и предстоящих переменах',
          'Хочу выбрать тему вместе с психологом',
        ],
      },
      {
        id: 'opening',
        text: 'Как вам было бы удобнее начать разговор?',
        options: [
          'Рассказать об одном недавнем событии',
          'Задать вопрос о том, как проходит встреча',
          'Воспользоваться заранее подготовленными заметками',
          'Попросить психолога задать первый вопрос',
        ],
      },
      {
        id: 'question',
        text: 'Какой вопрос вы хотели бы задать на встрече?',
      },
      {
        id: 'before',
        text: 'Что вам хотелось бы уточнить перед встречей?',
        options: [
          'Где пройдёт встреча',
          'Сколько времени она займёт',
          'Как устроена конфиденциальность',
          'Пока вопросов нет',
        ],
      },
      {
        id: 'expectations',
        text: 'Что вы хотели бы получить от первой встречи?',
        options: [
          'Возможность спокойно рассказать о ситуации',
          'Более ясное понимание того, что меня беспокоит',
          'Представление о том, с чего начать',
          'Пока трудно сказать',
        ],
      },
    ],
  },
];

export const surveyMocks: TSurveyDetail[] = definitions.map((survey) => ({
  id: survey.id,
  title: survey.title,
  created_at: survey.created_at,
  description: survey.description,
  estimated_duration_minutes: survey.estimated_duration_minutes,
  image_url: null,
  questions_count: survey.questions.length,
  questions: survey.questions.map(({ id, text, options = [] }) => ({
    id,
    text,
    options: options.map((optionText) => ({
      id: optionText,
      text: optionText,
    })),
  })),
  is_completed: false,
}));
