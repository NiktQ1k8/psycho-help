import { useQuery } from '@tanstack/react-query';
import { Alert, AutoComplete, Button, Empty, Input, Pagination } from 'antd';
import { useMemo } from 'react';
import { Link } from 'react-router';

import { getUserFullName } from '@/entities/auth/model/user-name';
import { medicalRecordQueries } from '@/entities/medical-record/queries';
import { therapistQueries } from '@/entities/therapist/queries';
import { usePsychologistView } from '@/features/personal-cabinet/model/psychologist-view';
import { getRequestErrorMessage } from '@/shared/api/errors';
import { SLUG } from '@/shared/config/slug';
import { normalizeSearch } from '@/shared/lib/normalize-search';
import { Loader } from '@/shared/ui/Loader/Loader';

import './MedicalRecords.antd.scss';
import styles from './MedicalRecords.module.scss';

interface IMedicalRecordsProps {
  staffId: string;
}

const ITEMS_PER_PAGE = 10;
const collator = new Intl.Collator('ru');

const getSuggestions = (values: string[]) =>
  [...new Set(values)].slice(0, ITEMS_PER_PAGE).map((value) => ({ value }));

export const MedicalRecords = ({ staffId }: IMedicalRecordsProps) => {
  const { medicalRecordFilters, setMedicalRecordFilter, setMedicalRecordPage } =
    usePsychologistView();
  const { nameQuery, groupQuery, psychologistId, currentPage } =
    medicalRecordFilters;
  const { data, isLoading, isError, error, refetch } = useQuery(
    medicalRecordQueries.list(staffId, psychologistId),
  );
  const therapistsQuery = useQuery(therapistQueries.all());
  const psychologistOptions = useMemo(
    () =>
      (therapistsQuery.data ?? [])
        .map((therapist) => ({
          id: therapist.id,
          fullName: getUserFullName(therapist),
        }))
        .sort((a, b) => collator.compare(a.fullName, b.fullName)),
    [therapistsQuery.data],
  );

  const records = useMemo(
    () =>
      (data ?? [])
        .map(({ id, user, note }) => ({
          id,
          user,
          note,
          fullName: getUserFullName(user),
          initial: user.last_name.trim().charAt(0).toLocaleUpperCase('ru'),
        }))
        .sort((a, b) => {
          const byInitial = collator.compare(a.initial, b.initial);
          if (byInitial !== 0) return byInitial;
          const byLastName = collator.compare(
            a.user.last_name,
            b.user.last_name,
          );
          if (byLastName !== 0) return byLastName;
          return collator.compare(a.fullName, b.fullName);
        }),
    [data],
  );

  const nameSearch = normalizeSearch(nameQuery);
  const groupSearch = normalizeSearch(groupQuery);
  const matchesName = (name: string) =>
    normalizeSearch(name).includes(nameSearch);
  const matchesGroup = (group: string | null) =>
    normalizeSearch(group ?? '').includes(groupSearch);
  const filtered = records.filter(
    ({ fullName, user }) =>
      matchesName(fullName) && matchesGroup(user.study_group),
  );
  const nameSuggestions = nameSearch
    ? getSuggestions(filtered.map(({ fullName }) => fullName))
    : [];
  const groupSuggestions = groupSearch
    ? getSuggestions(filtered.map(({ user }) => user.study_group ?? ''))
    : [];
  const page = Math.min(
    currentPage,
    Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE)),
  );

  const groups = new Map<string, typeof filtered>();
  for (const record of filtered.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE,
  )) {
    const group = groups.get(record.initial);
    if (group) group.push(record);
    else groups.set(record.initial, [record]);
  }

  let content;
  if (isLoading) {
    content = <Loader />;
  } else if (isError) {
    content = (
      <Alert
        action={
          <Button
            onClick={() => {
              void refetch();
            }}
          >
            Повторить
          </Button>
        }
        description={getRequestErrorMessage(error)}
        showIcon
        title="Не удалось загрузить карты консультируемых"
        type="error"
      />
    );
  } else if (filtered.length === 0) {
    content = (
      <Empty
        description={
          records.length > 0 || psychologistId
            ? 'Карты не найдены'
            : 'Карт консультируемых пока нет'
        }
      />
    );
  } else {
    content = (
      <>
        <table className={styles.table} aria-label="Карты консультируемых">
          <thead>
            <tr>
              <th scope="col">ФИО</th>
              <th className={styles.group} scope="col">
                Группа
              </th>
              <th scope="col">Заметки</th>
            </tr>
          </thead>
          {[...groups].map(([initial, entries]) => (
            <tbody key={initial}>
              <tr className={styles.initial}>
                <th colSpan={3} scope="rowgroup">
                  {initial}
                </th>
              </tr>
              {entries.map(({ id, user, fullName, note }) => (
                <tr className={styles.row} key={id}>
                  <td>
                    <Link
                      className={styles.patient}
                      to={`${SLUG.CABINET_MEDICAL_RECORD}/${id}`}
                    >
                      {fullName}
                    </Link>
                  </td>
                  <td>{user.study_group || '—'}</td>
                  <td>
                    <span className={styles.note}>{note || '—'}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          ))}
        </table>
        {filtered.length > ITEMS_PER_PAGE && (
          <div className={styles.pagination} data-medical-record-pagination>
            <Pagination
              current={page}
              onChange={setMedicalRecordPage}
              pageSize={ITEMS_PER_PAGE}
              responsive
              showSizeChanger={false}
              total={filtered.length}
            />
          </div>
        )}
      </>
    );
  }

  return (
    <section className={styles.wrapper}>
      <h1 className={styles.title}>Карты консультируемых</h1>
      <div className={styles.filters} role="search">
        <AutoComplete
          onChange={(value) => setMedicalRecordFilter('nameQuery', value)}
          options={nameSuggestions}
          showSearch={{ filterOption: false }}
          value={nameQuery}
        >
          <Input allowClear aria-label="Поиск по ФИО" placeholder="ФИО" />
        </AutoComplete>
        <AutoComplete
          onChange={(value) => setMedicalRecordFilter('groupQuery', value)}
          options={groupSuggestions}
          showSearch={{ filterOption: false }}
          value={groupQuery}
        >
          <Input allowClear aria-label="Поиск по группе" placeholder="Группа" />
        </AutoComplete>
        <select
          className={styles.psychologistSelect}
          aria-label="Фильтр по психологу"
          disabled={!psychologistId && psychologistOptions.length === 0}
          onChange={(event) =>
            setMedicalRecordFilter('psychologistId', event.currentTarget.value)
          }
          value={psychologistId}
        >
          <option value="">
            {therapistsQuery.isPending && !psychologistId
              ? 'Загрузка психологов…'
              : 'Все психологи'}
          </option>
          {psychologistId &&
            !psychologistOptions.some(({ id }) => id === psychologistId) && (
              <option value={psychologistId}>
                {therapistsQuery.isPending
                  ? 'Выбранный психолог'
                  : 'Психолог недоступен'}
              </option>
            )}
          {psychologistOptions.map(({ id, fullName }) => (
            <option key={id} value={id}>
              {fullName}
            </option>
          ))}
        </select>
      </div>
      {therapistsQuery.isError && !therapistsQuery.data && (
        <Alert
          action={
            <Button
              loading={therapistsQuery.isFetching}
              onClick={() => {
                void therapistsQuery.refetch();
              }}
            >
              Повторить
            </Button>
          }
          description={getRequestErrorMessage(therapistsQuery.error)}
          showIcon
          title="Не удалось загрузить список психологов"
          type="error"
        />
      )}
      {content}
    </section>
  );
};
