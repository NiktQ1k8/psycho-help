import {
  CloseCircleFilled,
  SearchOutlined,
  SortAscendingOutlined,
  SortDescendingOutlined,
} from '@ant-design/icons';
import { AutoComplete, Input } from 'antd';
import type { DateTime } from 'luxon';

import { AppointmentStatusTag } from '@/entities/appointment/status';
import {
  type TAppointmentStatusFilter,
  type TFormatFilter,
  usePsychologistView,
} from '@/features/personal-cabinet/model/psychologist-view';
import { moscowDate, toApiDate } from '@/shared/lib/date-time';
import { DatePicker } from '@/shared/ui/date-picker/MoscowDatePicker';

import styles from './AppointmentFilters.module.scss';

interface IAppointmentFiltersProps {
  defaultPsychologistId: string;
  psychologistOptions: { id: string; name: string }[];
  searchSuggestions: { value: string }[];
}

const STATUS_OPTIONS = [
  { value: 'all', label: 'Все статусы' },
  ...Object.entries(AppointmentStatusTag).map(([value, { text }]) => ({
    value,
    label: text,
  })),
];

const FORMAT_OPTIONS: { value: TFormatFilter; label: string }[] = [
  { value: 'all', label: 'Все форматы' },
  { value: 'offline', label: 'Очно' },
  { value: 'online', label: 'Онлайн' },
];

const isStatusFilter = (value: string): value is TAppointmentStatusFilter =>
  value === 'all' || Object.hasOwn(AppointmentStatusTag, value);

export const AppointmentFilters = ({
  defaultPsychologistId,
  psychologistOptions,
  searchSuggestions,
}: IAppointmentFiltersProps) => {
  const {
    appointmentFilters: {
      searchQuery,
      formatFilter,
      statusFilter,
      dateRange,
      sortDirection,
      psychologistUserId,
    },
    setSearchQuery,
    setFormatFilter,
    setStatusFilter,
    setDateRange,
    setSortDirection,
    setAppointmentPsychologist,
    resetFilters,
  } = usePsychologistView();
  const selectedPsychologistId = psychologistUserId ?? defaultPsychologistId;
  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    formatFilter !== 'all' ||
    statusFilter !== 'all' ||
    dateRange !== null ||
    sortDirection !== 'asc' ||
    selectedPsychologistId !== '';

  return (
    <div className={styles.filters}>
      <div className={styles.filters__bar} role="search">
        <AutoComplete
          className={styles['filters__search-autocomplete']}
          onChange={setSearchQuery}
          options={searchSuggestions}
          value={searchQuery}
        >
          <Input
            className={styles['filters__search-input']}
            allowClear
            aria-label="Поиск по ФИО"
            classNames={{ suffix: styles['filters__search-suffix'] }}
            placeholder="Поиск по ФИО"
            suffix={<SearchOutlined />}
          />
        </AutoComplete>

        <div className={styles['filters__status-select']}>
          <select
            className={styles['filters__native-select']}
            aria-label="Статус"
            onChange={(event) => {
              const { value } = event.currentTarget;
              if (isStatusFilter(value)) setStatusFilter(value);
            }}
            value={statusFilter}
          >
            {STATUS_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          {statusFilter !== 'all' && (
            <button
              className={styles['filters__clear-select']}
              aria-label="Очистить фильтр по статусу"
              onClick={() => setStatusFilter('all')}
              type="button"
            >
              <CloseCircleFilled aria-hidden />
            </button>
          )}
        </div>

        <div className={styles['filters__format-select']}>
          <select
            className={styles['filters__native-select']}
            aria-label="Формат встречи"
            onChange={(event) => {
              const { value } = event.currentTarget;
              const option = FORMAT_OPTIONS.find(
                (format) => format.value === value,
              );
              if (option) setFormatFilter(option.value);
            }}
            value={formatFilter}
          >
            {FORMAT_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          {formatFilter !== 'all' && (
            <button
              className={styles['filters__clear-select']}
              aria-label="Очистить фильтр по формату"
              onClick={() => setFormatFilter('all')}
              type="button"
            >
              <CloseCircleFilled aria-hidden />
            </button>
          )}
        </div>

        <div className={styles['filters__date-and-psychologist']}>
          <DatePicker.RangePicker
            className={styles['filters__date-range']}
            allowClear
            format="DD.MM.YYYY"
            onChange={(dates: [DateTime | null, DateTime | null] | null) => {
              if (dates?.[0]?.isValid === true && dates[1]?.isValid === true) {
                setDateRange([
                  toApiDate(dates[0].startOf('day')),
                  toApiDate(dates[1].startOf('day')),
                ]);
                return;
              }
              setDateRange(null);
            }}
            placeholder={['От', 'До']}
            separator={
              <span className={styles['filters__date-separator']}>
                &#10132;
              </span>
            }
            value={
              dateRange
                ? [moscowDate(dateRange[0]), moscowDate(dateRange[1])]
                : null
            }
          />
          <select
            className={styles['filters__psychologist-select']}
            aria-label="Фильтр по психологу"
            onChange={(event) => {
              const { value } = event.currentTarget;
              setAppointmentPsychologist(
                value === defaultPsychologistId ? null : value,
              );
            }}
            value={selectedPsychologistId}
          >
            <option value="">Все психологи</option>
            {selectedPsychologistId &&
              !psychologistOptions.some(
                ({ id }) => id === selectedPsychologistId,
              ) && (
                <option value={selectedPsychologistId}>
                  Психолог без записей
                </option>
              )}
            {psychologistOptions.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className={styles.filters__bar__second}>
        <button
          className={styles['filters__sort-button']}
          onClick={() =>
            setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
          }
          type="button"
        >
          Сортировка по дате
          {sortDirection === 'desc' ? (
            <SortDescendingOutlined />
          ) : (
            <SortAscendingOutlined />
          )}
        </button>

        {hasActiveFilters && (
          <button
            className={styles['filters__reset-button']}
            onClick={resetFilters}
            type="button"
          >
            Сбросить фильтры
          </button>
        )}
      </div>
    </div>
  );
};
