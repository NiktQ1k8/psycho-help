import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query';

import { testApi } from './tests';

const PAGE_SIZE = 6;
const CATALOG_LOOKUP_PAGE_SIZE = 100;

export const testQueryKey = {
  list: 'test.list',
  byId: 'test.byId',
  questionCount: 'test.questionCount',
  questions: 'test.questions',
  attempt: 'test.attempt',
};

export const testQueries = {
  list: () =>
    infiniteQueryOptions({
      queryKey: [testQueryKey.list],
      networkMode: 'always',
      initialPageParam: 0,
      queryFn: ({ pageParam, signal }) =>
        testApi.list(pageParam, PAGE_SIZE, signal),
      getNextPageParam: (page, _pages, skip) =>
        page.length === PAGE_SIZE ? skip + page.length : undefined,
    }),

  byId: (testId: string) =>
    queryOptions({
      queryKey: [testQueryKey.byId, testId],
      networkMode: 'always',
      queryFn: ({ signal }) => testApi.byId(testId, signal),
      enabled: !!testId,
    }),

  questionCount: (testId: string) =>
    queryOptions({
      queryKey: [testQueryKey.questionCount, testId],
      networkMode: 'always',
      queryFn: async ({ client, signal }) => {
        const cached = client.getQueryData(testQueries.list().queryKey);
        const cachedItem = cached?.pages
          .flat()
          .find((test) => test.id === testId);
        if (cachedItem?.questions_count !== undefined) {
          return cachedItem.questions_count;
        }

        // Детальный API не отдаёт число вопросов. Оно доступно в каталоге
        for (let skip = 0; ; skip += CATALOG_LOOKUP_PAGE_SIZE) {
          // oxlint-disable-next-line no-await-in-loop -- Следующая страница нужна только после полной страницы без нужного теста
          const page = await testApi.list(
            skip,
            CATALOG_LOOKUP_PAGE_SIZE,
            signal,
          );
          const item = page.find((test) => test.id === testId);
          if (item || page.length < CATALOG_LOOKUP_PAGE_SIZE) {
            return item?.questions_count ?? null;
          }
        }
      },
    }),

  questions: (testId: string, userId: string) =>
    queryOptions({
      queryKey: [testQueryKey.questions, userId, testId],
      queryFn: ({ signal }) => testApi.questions(testId, signal),
      enabled: !!testId && !!userId,
    }),

  attempt: (testId: string, userId: string, attemptId: string) =>
    queryOptions({
      queryKey: [testQueryKey.attempt, userId, testId, attemptId],
      networkMode: 'always',
      queryFn: ({ signal }) => testApi.attempt(testId, attemptId, signal),
      enabled: !!testId && !!userId && !!attemptId,
    }),
};
