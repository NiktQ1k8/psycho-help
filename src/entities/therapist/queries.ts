import {
  type QueryObserverOptions,
  mutationOptions,
  queryOptions,
} from '@tanstack/react-query';

import { useAuth } from '@/entities/auth/model/useAuth';
import { $api } from '@/shared/api/http.ts';

import { getOwnTherapist, updateOwnTherapist } from './api';
import type {
  TTherapist,
  TTherapistListParams,
  TTherapistProfileUpdate,
  TTherapistSchedule,
  TTherapistScheduleParams,
  TTherapistStatus,
} from './types';

export const therapistQueryKey = {
  list: 'therapist.list',
  byId: 'therapist.byId',
  me: 'therapist.me',
  schedule: 'therapist.schedule',
  statuses: 'therapist.statuses',
};

export const therapistQueries = {
  me: (userId: string) =>
    queryOptions({
      queryKey: [therapistQueryKey.me, userId],
      queryFn: ({ signal }) => getOwnTherapist(signal),
      enabled: !!userId,
    }),

  statuses: (userId: string) =>
    queryOptions({
      queryKey: [therapistQueryKey.statuses, userId],
      queryFn: async ({ signal }) =>
        (
          await $api.get<TTherapistStatus[]>(`/therapists/${userId}/statuses`, {
            signal,
          })
        ).data,
      enabled: !!userId,
    }),

  schedule: (id: string, params?: TTherapistScheduleParams) =>
    queryOptions({
      queryKey: [therapistQueryKey.schedule, id, params],
      queryFn: async ({ signal }) =>
        (
          await $api.get<TTherapistSchedule>(`/therapists/${id}/schedule`, {
            params,
            signal,
          })
        ).data,
      enabled: !!id,
    }),

  list: (params?: TTherapistListParams) => {
    const requestParams = { take: 100, ...params };
    return queryOptions<TTherapist[], Error>({
      queryKey: [therapistQueryKey.list, requestParams],
      queryFn: async ({ signal }) =>
        (
          await $api.get<TTherapist[]>('/therapists/', {
            signal,
            params: requestParams,
          })
        ).data,
    });
  },

  byId: (
    id: string,
    options?: Partial<QueryObserverOptions<TTherapist, Error>>,
  ) =>
    queryOptions<TTherapist, Error>({
      ...options,
      queryKey: [therapistQueryKey.byId, id],
      queryFn: async ({ signal }) =>
        (await $api.get<TTherapist>(`/therapists/${id}`, { signal })).data,
      enabled: id ? (options?.enabled ?? true) : false,
    }),
};

export const therapistMutations = {
  updateMe: (userId: string) =>
    mutationOptions({
      mutationKey: [therapistQueryKey.me, userId],
      scope: { id: `therapist.me:${userId}` },
      mutationFn: (body: TTherapistProfileUpdate) => {
        if (useAuth.getState().user?.id !== userId)
          throw new Error('Сессия изменилась');
        return updateOwnTherapist(body);
      },
      onSuccess: async (profile, body, _result, { client }) => {
        const { queryKey } = therapistQueries.me(userId);
        await client.cancelQueries({ queryKey });
        if (useAuth.getState().user?.id === userId)
          client.setQueryData(queryKey, profile);
        await Promise.all([
          client.invalidateQueries({ queryKey: [therapistQueryKey.list] }),
          client.invalidateQueries({
            queryKey: [therapistQueryKey.byId, profile.id],
          }),
          body.office !== undefined &&
            client.invalidateQueries({
              queryKey: [therapistQueryKey.schedule, profile.id],
            }),
        ]);
      },
    }),
};
