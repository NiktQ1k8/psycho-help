import type { TPsyTestListItem, TTestQuestion } from '../types';

const mockTestResults = [
  {
    id: 'planner',
    title: 'Планировщик',
    description:
      'Тебе проще взяться за дело, когда понятны цель и порядок действий. Ты умеешь разбивать большие задачи на шаги и замечать детали, которые легко упустить.',
  },
  {
    id: 'practitioner',
    title: 'Практик',
    description:
      'Тебе проще разобраться в новом деле, когда можно сразу что-то попробовать. Ты быстро переходишь от обсуждения к действию и меняешь подход по ходу работы.',
  },
  {
    id: 'connector',
    title: 'Командный игрок',
    description:
      'Ты часто начинаешь с разговора. Тебе важно услышать мнение других, собрать разные идеи и помочь людям договориться.',
  },
  {
    id: 'explorer',
    title: 'Исследователь',
    description:
      'Тебя увлекает поиск возможностей. Ты любишь рассматривать разные варианты и замечаешь, где можно попробовать подход, о котором ещё никто не подумал.',
  },
] as const;

export type TMockTestResult = (typeof mockTestResults)[number];
export type TMockTestType = TMockTestResult['id'];

const questions = [
  {
    text: 'Тебе дали задачу, с которой ты раньше не сталкивался. С чего начнёшь?',
    options: [
      {
        id: 'planner',
        text: 'Уточню, какой результат нужен, и разобью задачу на шаги.',
      },
      {
        id: 'practitioner',
        text: 'Попробую сделать первый шаг и посмотрю, что получится.',
      },
      {
        id: 'connector',
        text: 'Спрошу кого-нибудь, кто уже решал похожую задачу.',
      },
      {
        id: 'explorer',
        text: 'Придумаю несколько способов подойти к задаче и выберу самый интересный.',
      },
    ],
  },
  {
    text: 'У тебя неожиданно освободилось несколько часов. Чем займёшься?',
    options: [
      { id: 'connector', text: 'Напишу кому-нибудь и предложу встретиться.' },
      {
        id: 'practitioner',
        text: 'Возьмусь за то, что давно хотел попробовать.',
      },
      { id: 'planner', text: 'Закрою пару дел, которые давно откладывал.' },
      {
        id: 'explorer',
        text: 'Поищу новое место или занятие, которое меня заинтересует.',
      },
    ],
  },
  {
    text: 'Вы с друзьями решили устроить небольшую поездку. Что ты охотнее возьмёшь на себя?',
    options: [
      { id: 'explorer', text: 'Найду необычные места, куда можно заглянуть.' },
      { id: 'connector', text: 'Соберу пожелания всех и помогу договориться.' },
      { id: 'planner', text: 'Проверю, как добраться, и составлю маршрут.' },
      {
        id: 'practitioner',
        text: 'Возьму на себя то, что можно сделать уже сейчас, например забронирую билеты.',
      },
    ],
  },
  {
    text: 'Привычный способ решить проблему перестал работать. Что ты сделаешь?',
    options: [
      {
        id: 'practitioner',
        text: 'Проверю на практике самый простой из доступных вариантов.',
      },
      {
        id: 'planner',
        text: 'Сравню, что изменилось, и найду место, где возникла проблема.',
      },
      {
        id: 'explorer',
        text: 'Попробую взглянуть на задачу под другим углом и придумать новый способ.',
      },
      {
        id: 'connector',
        text: 'Обсужу ситуацию с кем-нибудь, чтобы услышать другой взгляд.',
      },
    ],
  },
  {
    text: 'Ты решил освоить новое хобби. Что поможет тебе втянуться?',
    options: [
      {
        id: 'planner',
        text: 'Понятная программа, по которой можно двигаться в своём темпе.',
      },
      {
        id: 'practitioner',
        text: 'Возможность сразу сделать что-то своими руками.',
      },
      {
        id: 'connector',
        text: 'Знакомство с людьми, которые уже этим увлекаются.',
      },
      {
        id: 'explorer',
        text: 'Свобода пробовать разные направления и находить своё.',
      },
    ],
  },
  {
    text: 'До сдачи общего проекта остался один день. Что ты сделаешь первым?',
    options: [
      {
        id: 'connector',
        text: 'Узнаю, кому нужна помощь, и помогу распределить оставшуюся работу.',
      },
      {
        id: 'practitioner',
        text: 'Возьму один из незакрытых пунктов и доведу его до конца.',
      },
      {
        id: 'planner',
        text: 'Определю, без чего проект нельзя сдать, и расставлю приоритеты.',
      },
      {
        id: 'explorer',
        text: 'Найду способ упростить работу, чтобы команда успела к сроку.',
      },
    ],
  },
  {
    text: 'Как тебе удобнее выбирать между несколькими хорошими вариантами?',
    options: [
      { id: 'planner', text: 'Сравнить их по важным для меня критериям.' },
      {
        id: 'connector',
        text: 'Посоветоваться с человеком, которому доверяю.',
      },
      {
        id: 'explorer',
        text: 'Представить, какие возможности откроет каждый вариант.',
      },
      {
        id: 'practitioner',
        text: 'По возможности попробовать варианты и решить по опыту.',
      },
    ],
  },
  {
    text: 'Что приносит тебе больше всего удовольствия в общем деле?',
    options: [
      {
        id: 'practitioner',
        text: 'Видеть, как из идеи получается что-то рабочее.',
      },
      {
        id: 'explorer',
        text: 'Найти ход, который раньше никому не приходил в голову.',
      },
      {
        id: 'connector',
        text: 'Видеть, что людям удалось договориться и сработаться.',
      },
      {
        id: 'planner',
        text: 'Навести порядок в сложной задаче и довести её до результата.',
      },
    ],
  },
] satisfies { text: string; options: { id: TMockTestType; text: string }[] }[];

export const mockTestQuestions: TTestQuestion[] = questions.map(
  ({ text, options }, index) => ({
    id: String(index + 1),
    image: null,
    options,
    position: index + 1,
    text,
    type: 'single_choice',
  }),
);

export const mockTest = {
  id: 'new-situation',
  title: 'Как ты действуешь в новой ситуации?',
  description:
    'Тест определяет, какой подход тебе ближе, когда нужно разобраться в чём-то новом, принять решение или начать работу.',
  image: null,
  type: 'Медицинский',
  questions_count: mockTestQuestions.length,
  estimated_duration_minutes: 5,
} satisfies Omit<TPsyTestListItem, 'created_at' | 'url'>;

export const isMockTestType = (value: unknown): value is TMockTestType =>
  mockTestResults.some(({ id }) => id === value);

export const getMockTestResults = (answers: TMockTestType[]) => {
  const scores = mockTestResults.map((result) => ({
    result,
    score: answers.filter((answer) => answer === result.id).length,
  }));
  const highestScore = Math.max(...scores.map(({ score }) => score));

  return scores
    .filter(({ score }) => score === highestScore)
    .map(({ result }) => result);
};
