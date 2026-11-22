import { useQuery } from '@tanstack/react-query';
import { Alert, AutoComplete, Button, Empty, Input, Pagination } from 'antd';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';

import { getUserFullName } from '@/entities/auth/model/user-name';
import { medicalRecordQueries } from '@/entities/medical-record/queries';
import { usePsychologistView } from '@/features/personal-cabinet/model/psychologist-view';
import { getRequestErrorMessage } from '@/shared/api/errors';
import { SLUG } from '@/shared/config/slug';
import { Loader } from '@/shared/ui/loader/loader';
import { normalizeSearch } from '@/shared/utils/normalizeSearch';

import './MedicalRecords.antd.scss';
import styles from './MedicalRecords.module.scss';

interface IMedicalRecordsProps {
  staffId: string;
}

const ITEMS_PER_PAGE = 10;
const collator = new Intl.Collator('ru');

const getSuggestions = (values: string[], search: string) =>
  search
    ? [...new Set(values)]
        .filter((value) => normalizeSearch(value).includes(search))
        .slice(0, 10)
        .map((value) => ({ value }))
    : [];

export const MedicalRecords = ({ staffId }: IMedicalRecordsProps) => {
  const { medicalRecordFilters, setMedicalRecordSearch, setMedicalRecordPage } =
    usePsychologistView();
  const { nameQuery, groupQuery, currentPage } = medicalRecordFilters;
  const { data, isLoading, isError, error, refetch } = useQuery(
    medicalRecordQueries.list(staffId),
  );

  const records = useMemo(
    () =>
      (data ?? [])
        .map((record) => ({
          ...record,
          fullName: getUserFullName(record.user),
          initial: record.user.last_name
            .trim()
            .charAt(0)
            .toLocaleUpperCase('ru'),
        }))
        .sort(
          (a, b) =>
            collator.compare(a.initial, b.initial) ||
            collator.compare(a.user.last_name, b.user.last_name) ||
            collator.compare(a.fullName, b.fullName),
        ),
    [data],
  );

  const nameSearch = normalizeSearch(nameQuery);
  const groupSearch = normalizeSearch(groupQuery);
  const matchesName = (name: string) =>
    normalizeSearch(name).includes(nameSearch);
  const matchesGroup = (group: string | null) =>
    normalizeSearch(group ?? '').includes(groupSearch);
  const nameSuggestions = getSuggestions(
    records
      .filter(({ user }) => matchesGroup(user.study_group))
      .map(({ fullName }) => fullName),
    nameSearch,
  );
  const groupSuggestions = getSuggestions(
    records
      .filter(({ fullName }) => matchesName(fullName))
      .map(({ user }) => user.study_group ?? ''),
    groupSearch,
  );
  const filtered = records.filter(
    ({ fullName, user }) =>
      matchesName(fullName) && matchesGroup(user.study_group),
  );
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

  return (
    <section className={styles.wrapper}>
      <h1 className={styles.title}>Карты консультируемых</h1>
      <div className={styles.filters} role="search">
        <AutoComplete
          options={nameSuggestions}
          showSearch={{ filterOption: false }}
          value={nameQuery}
          onChange={(value) => setMedicalRecordSearch('nameQuery', value)}
        >
          <Input allowClear aria-label="Поиск по ФИО" placeholder="ФИО" />
        </AutoComplete>
        <AutoComplete
          options={groupSuggestions}
          showSearch={{ filterOption: false }}
          value={groupQuery}
          onChange={(value) => setMedicalRecordSearch('groupQuery', value)}
        >
          <Input allowClear aria-label="Поиск по группе" placeholder="Группа" />
        </AutoComplete>
      </div>
      {isLoading ? (
        <Loader />
      ) : isError ? (
        <Alert
          action={<Button onClick={() => void refetch()}>Повторить</Button>}
          description={getRequestErrorMessage(error)}
          showIcon
          title="Не удалось загрузить карты консультируемых"
          type="error"
        />
      ) : !filtered.length ? (
        <Empty
          description={
            records.length
              ? 'Карты не найдены'
              : 'Карт консультируемых пока нет'
          }
        />
      ) : (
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
                pageSize={ITEMS_PER_PAGE}
                responsive
                showSizeChanger={false}
                total={filtered.length}
                onChange={setMedicalRecordPage}
              />
            </div>
          )}
        </>
      )}
    </section>
  );
};
