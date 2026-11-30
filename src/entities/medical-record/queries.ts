import { mutationOptions, queryOptions } from '@tanstack/react-query';
import { isAxiosError } from 'axios';

import { useAuth } from '@/entities/auth/model/use-auth';

import { medicalRecordApi } from './api';
import type {
  TMedicalRecordNote,
  TMedicalRecordPreview,
  TMedicalTestAttemptsParams,
} from './types';

export const medicalRecordQueryKey = {
  list: 'medicalRecord.list',
  byId: 'medicalRecord.byId',
  note: 'medicalRecord.note',
  testAttempts: 'medicalRecord.testAttempts',
  testAttempt: 'medicalRecord.testAttempt',
};

const medicalRecordListKey = (staffId: string) => [
  medicalRecordQueryKey.list,
  staffId,
];

export const medicalRecordQueries = {
  list: (staffId: string, psychologistId: string) =>
    queryOptions({
      queryKey: [...medicalRecordListKey(staffId), psychologistId],
      queryFn: ({ signal }) => medicalRecordApi.list(psychologistId, signal),
      enabled: !!staffId,
    }),

  byId: (staffId: string, id: string) =>
    queryOptions({
      queryKey: [medicalRecordQueryKey.byId, staffId, id],
      queryFn: ({ signal }) => medicalRecordApi.byId(id, signal),
      enabled: !!staffId && !!id,
    }),

  testAttempts: (
    staffId: string,
    id: string,
    params?: TMedicalTestAttemptsParams,
  ) => {
    const requestParams = { skip: 0, take: 100, ...params };
    return queryOptions({
      queryKey: [
        medicalRecordQueryKey.testAttempts,
        staffId,
        id,
        requestParams,
      ],
      queryFn: ({ signal }) =>
        medicalRecordApi.testAttempts(id, requestParams, signal),
      enabled: !!staffId && !!id,
    });
  },

  testAttempt: (staffId: string, id: string, attemptId: string) =>
    queryOptions({
      queryKey: [medicalRecordQueryKey.testAttempt, staffId, id, attemptId],
      queryFn: ({ signal }) =>
        medicalRecordApi.testAttempt(id, attemptId, signal),
      enabled: !!staffId && !!id && !!attemptId,
    }),
};

export const medicalRecordMutations = {
  updateNote: (staffId: string, id: string) => {
    const detail = medicalRecordQueries.byId(staffId, id);
    const listKey = medicalRecordListKey(staffId);
    return mutationOptions({
      mutationKey: [medicalRecordQueryKey.note, staffId, id],
      scope: { id: `medicalRecord.note:${id}` },
      mutationFn: (body: TMedicalRecordNote) => {
        if (useAuth.getState().user?.id !== staffId) {
          throw new Error('Сессия изменилась');
        }
        return medicalRecordApi.updateNote(id, body);
      },
      onSuccess: async (note, _body, _result, { client }) => {
        await Promise.all([
          client.cancelQueries({ queryKey: detail.queryKey }),
          client.cancelQueries({ queryKey: listKey }),
        ]);
        if (useAuth.getState().user?.id !== staffId) return;
        const cachedRecord = client.getQueryData(detail.queryKey);
        if (!cachedRecord || cachedRecord.note_version <= note.note_version) {
          client.setQueryData(
            detail.queryKey,
            (record) => record && { ...record, ...note },
          );
          client.setQueriesData<TMedicalRecordPreview[]>(
            { queryKey: listKey },
            (records) =>
              records?.map((record) =>
                record.id === id ? { ...record, note: note.note } : record,
              ),
          );
        }
        void client.invalidateQueries({ queryKey: detail.queryKey });
        void client.invalidateQueries({ queryKey: listKey });
      },
      onError: (error, _body, _result, { client }) => {
        if (isAxiosError(error) && error.response?.status === 409) {
          void client.invalidateQueries({ queryKey: detail.queryKey });
          void client.invalidateQueries({ queryKey: listKey });
        }
      },
    });
  },
};
