export const normalizeSearch = (value: string): string =>
  value.trim().replaceAll(/\s+/gu, ' ').toLowerCase().replaceAll('ё', 'е');
