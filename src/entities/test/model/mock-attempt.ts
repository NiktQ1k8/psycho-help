import { isMockTestType, mockTest, type TMockTestType } from './mock';

export type TMockTestAttempt = {
  answers: TMockTestType[];
  selected?: TMockTestType;
};

const storageKey = (userId?: string) =>
  `mock-test:v1:${mockTest.id}:${userId ? `user:${userId}` : 'guest'}`;

export const readMockTestAttempt = (
  userId?: string,
): TMockTestAttempt | null => {
  try {
    const saved = localStorage.getItem(storageKey(userId));
    if (!saved) return null;

    const value: unknown = JSON.parse(saved);
    if (
      typeof value !== 'object' ||
      value === null ||
      !('answers' in value) ||
      !Array.isArray(value.answers) ||
      value.answers.length > mockTest.questions_count ||
      !value.answers.every(isMockTestType)
    ) {
      return null;
    }

    const selected = 'selected' in value ? value.selected : undefined;
    return {
      answers: value.answers,
      selected:
        value.answers.length < mockTest.questions_count &&
        isMockTestType(selected)
          ? selected
          : undefined,
    };
  } catch {
    return null;
  }
};

export const saveMockTestAttempt = (
  userId: string | undefined,
  attempt: TMockTestAttempt,
) => {
  try {
    localStorage.setItem(storageKey(userId), JSON.stringify(attempt));
    return true;
  } catch {
    return false;
  }
};

export const clearMockTestDraft = (userId: string) => {
  const attempt = readMockTestAttempt(userId);
  if (attempt && attempt.answers.length < mockTest.questions_count) {
    try {
      localStorage.removeItem(storageKey(userId));
    } catch {
      // Хранилище может быть заблокировано браузером
    }
  }
};
