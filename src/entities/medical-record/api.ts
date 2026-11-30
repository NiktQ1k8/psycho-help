import type { TTestAttempt, TTestAttemptSummary } from '@/entities/test/types';
import { $api } from '@/shared/api/http';

import type {
  TMedicalRecord,
  TMedicalRecordNote,
  TMedicalRecordPreview,
  TMedicalTestAttemptsParams,
} from './types';

const path = '/medical-records/';
const recordPath = (id: string) => `${path}${encodeURIComponent(id)}`;
const attemptsPath = (id: string) => `${recordPath(id)}/test-attempts`;
const timeout = 15_000;

export const medicalRecordApi = {
  list: async (psychologistId: string, signal?: AbortSignal) =>
    (
      await $api.get<TMedicalRecordPreview[]>(path, {
        params: psychologistId
          ? { psychologist_id: psychologistId }
          : undefined,
        signal,
        timeout,
      })
    ).data,

  byId: async (id: string, signal?: AbortSignal) =>
    (await $api.get<TMedicalRecord>(recordPath(id), { signal, timeout })).data,

  updateNote: async (id: string, body: TMedicalRecordNote) =>
    (
      await $api.patch<TMedicalRecordNote>(`${recordPath(id)}/note`, body, {
        timeout,
      })
    ).data,

  testAttempts: async (
    id: string,
    params: TMedicalTestAttemptsParams,
    signal?: AbortSignal,
  ) =>
    (
      await $api.get<TTestAttemptSummary[]>(attemptsPath(id), {
        params,
        signal,
        timeout,
      })
    ).data,

  testAttempt: async (id: string, attemptId: string, signal?: AbortSignal) =>
    (
      await $api.get<TTestAttempt>(
        `${attemptsPath(id)}/${encodeURIComponent(attemptId)}`,
        { signal, timeout },
      )
    ).data,
};
