import { Role } from '@/entities/role/helpers';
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
const isVisible = ({ user }: TMedicalRecordPreview) =>
  !new Role(user.roles).isStaff();
const hidePatronymic = <TRecord extends TMedicalRecordPreview>(
  record: TRecord,
): TRecord => {
  if (record.user.middle_name !== 'Хуев') {
    return record;
  }
  return { ...record, user: { ...record.user, middle_name: null } };
};

export const medicalRecordApi = {
  list: async (psychologistId: string, signal?: AbortSignal) => {
    const { data } = await $api.get<TMedicalRecordPreview[]>(path, {
      params: psychologistId ? { psychologist_id: psychologistId } : undefined,
      signal,
      timeout,
    });
    return data
      .filter((record) => isVisible(record))
      .map((record) => hidePatronymic(record));
  },

  byId: async (id: string, signal?: AbortSignal) => {
    const { data } = await $api.get<TMedicalRecord>(recordPath(id), {
      signal,
      timeout,
    });
    return isVisible(data) ? hidePatronymic(data) : null;
  },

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
