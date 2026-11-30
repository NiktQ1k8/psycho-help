import { $api } from '@/shared/api/http';
import type { TMessageResponse } from '@/shared/api/types';

import type {
  TTherapist,
  TTherapistListParams,
  TTherapistProfileUpdate,
  TTherapistStatus,
  TTherapistStatusRequest,
} from './types';

export const getTherapists = async (
  params: TTherapistListParams,
  signal?: AbortSignal,
) => (await $api.get<TTherapist[]>('/therapists/', { params, signal })).data;

export const getOwnTherapist = async (signal?: AbortSignal) =>
  (await $api.get<TTherapist>('/therapists/me', { signal })).data;

export const updateOwnTherapist = async (body: TTherapistProfileUpdate) =>
  (await $api.patch<TTherapist>('/therapists/me', body)).data;

export const createTherapistStatus = async (
  userId: string,
  body: TTherapistStatusRequest,
) =>
  (await $api.post<TTherapistStatus>(`/therapists/${userId}/statuses`, body))
    .data;

export const deleteTherapistStatus = async (userId: string, statusId: string) =>
  (
    await $api.delete<TMessageResponse>(
      `/therapists/${userId}/statuses/${statusId}`,
    )
  ).data;
