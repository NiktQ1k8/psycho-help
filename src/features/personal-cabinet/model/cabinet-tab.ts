import { optionalSessionStorage } from '@/shared/lib/session-storage';

const getStorageKey = (userId: string) => `cabinet-tab:${userId}`;

export const getLastCabinetTab = (userId: string) =>
  optionalSessionStorage.getItem(getStorageKey(userId));

export const rememberCabinetTab = (userId: string, tabId: string) =>
  optionalSessionStorage.setItem(getStorageKey(userId), tabId);
