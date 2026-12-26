import { useIsMutating, useMutation, useQuery } from '@tanstack/react-query';
import { Alert, App, Button, Input } from 'antd';
import { isAxiosError } from 'axios';
import { type ChangeEvent, type SubmitEvent, useState } from 'react';

import {
  therapistMutations,
  therapistQueries,
} from '@/entities/therapist/queries';
import type { TTherapistProfileUpdate } from '@/entities/therapist/types';
import { useCabinetDrafts } from '@/features/personal-cabinet/model/cabinet-drafts';
import { getRequestErrorMessage } from '@/shared/api/errors';

import styles from './PsychologistProfile.module.scss';

interface IPsychologistProfileProps {
  userId: string;
}

const fields = [
  { name: 'qualification', label: 'Квалификация', limit: 128 },
  { name: 'experience', label: 'Опыт', limit: 64 },
  {
    name: 'office',
    label: 'Адрес приёма',
    limit: 128,
    hint: 'Оставьте поле пустым, если принимаете только онлайн.',
  },
  { name: 'education', label: 'Образование', limit: 127 },
  {
    name: 'consult_areas',
    label: 'С чем помогаю',
    limit: 128,
    rows: 2,
    hint: 'Перечислите направления через запятую.',
  },
  { name: 'description', label: 'О себе', limit: 256, rows: 3 },
  {
    name: 'short_description',
    label: 'Подходы в работе',
    limit: 2047,
    rows: 4,
  },
] as const satisfies readonly {
  name: keyof TTherapistProfileUpdate;
  label: string;
  limit: number;
  rows?: number;
  hint?: string;
}[];

const getProfileError = (error: unknown, fallback: string) => {
  const status = isAxiosError(error) ? error.response?.status : undefined;
  if (status === 404) {
    return getRequestErrorMessage(error, 'Профиль психолога не найден.');
  }
  if (status === 422) {
    return getRequestErrorMessage(
      error,
      'Проверьте длину и содержимое изменённых полей и повторите попытку.',
    );
  }
  return getRequestErrorMessage(error, fallback);
};

export const PsychologistProfile = ({ userId }: IPsychologistProfileProps) => {
  const { message } = App.useApp();
  const query = useQuery(therapistQueries.me(userId));
  const profile = query.data;
  const draft = useCabinetDrafts((state) => state.therapistProfile);
  const setDraft = useCabinetDrafts((state) => state.setTherapistProfile);
  const clearDraft = useCabinetDrafts((state) => state.clearTherapistProfile);
  const [saveError, setSaveError] = useState('');
  const options = therapistMutations.updateMe(userId);
  const isSaving = useIsMutating({ mutationKey: options.mutationKey }) > 0;
  const save = useMutation({
    ...options,
    onMutate: () => useCabinetDrafts.getState().therapistProfile,
    onSuccess: async (data, body, submittedDraft, context) => {
      await options.onSuccess?.(data, body, submittedDraft, context);
      if (useCabinetDrafts.getState().therapistProfile === submittedDraft) {
        clearDraft();
        message.success('Профессиональный профиль сохранён');
      }
    },
  });

  const changes: TTherapistProfileUpdate = {};
  const errors: TTherapistProfileUpdate = {};
  for (const { name, limit } of fields) {
    const value = draft?.[name];
    if (value === undefined || value === profile?.[name]) continue;
    changes[name] = value;
    if (Array.from(value).length > limit) {
      errors[name] = `Максимальная длина — ${limit} симв.`;
    } else if (value.includes('\u0000')) {
      errors[name] = 'Поле содержит недопустимый символ.';
    }
  }
  const canSave =
    !isSaving &&
    Object.keys(changes).length > 0 &&
    Object.keys(errors).length === 0;

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSave) return;
    setSaveError('');
    try {
      await save.mutateAsync(changes);
    } catch (error) {
      setSaveError(
        getProfileError(
          error,
          'Не удалось сохранить профиль. Повторите попытку.',
        ),
      );
    }
  };

  return (
    <section className={styles.section} aria-labelledby="therapist-profile">
      <div className={styles.header}>
        <h2 id="therapist-profile">Профессиональный профиль</h2>
        {profile && !draft && (
          <Button onClick={() => setDraft({})}>Редактировать профиль</Button>
        )}
      </div>

      {query.isPending && <p role="status">Загрузка профиля…</p>}
      {query.isError && (
        <Alert
          action={
            <Button
              disabled={query.isFetching}
              onClick={() => {
                void query.refetch();
              }}
            >
              Повторить
            </Button>
          }
          showIcon
          title={getProfileError(query.error, 'Не удалось загрузить профиль.')}
          type="error"
        />
      )}

      {profile &&
        (draft ? (
          <form
            className={styles.form}
            noValidate
            onSubmit={(event) => {
              void handleSubmit(event);
            }}
          >
            <div className={styles.fields}>
              {fields.map((field) => {
                const { name, label } = field;
                const id = `therapist-profile-${name}`;
                const error = errors[name];
                const hint =
                  error ?? ('hint' in field ? field.hint : undefined);
                const props = {
                  'aria-describedby': hint ? `${id}-hint` : undefined,
                  'aria-invalid': !!error,
                  disabled: isSaving,
                  id,
                  name,
                  status: error ? ('error' as const) : undefined,
                  value: draft[name] ?? profile[name],
                  onChange: (
                    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
                  ) => {
                    const { value } = event.target;
                    setDraft({
                      [name]: value === profile[name] ? undefined : value,
                    });
                  },
                };
                return (
                  <div
                    className={
                      'rows' in field ? styles.wideField : styles.field
                    }
                    key={name}
                  >
                    <label htmlFor={id}>{label}</label>
                    {'rows' in field ? (
                      <Input.TextArea
                        {...props}
                        autoSize={{ minRows: field.rows, maxRows: 10 }}
                      />
                    ) : (
                      <Input {...props} />
                    )}
                    {hint && (
                      <p
                        className={error ? styles.error : styles.hint}
                        id={`${id}-hint`}
                      >
                        {hint}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
            {saveError && <Alert showIcon title={saveError} type="error" />}
            <div className={styles.actions}>
              <Button
                disabled={isSaving}
                onClick={() => {
                  clearDraft();
                  setSaveError('');
                }}
              >
                Отмена
              </Button>
              <Button
                disabled={!canSave}
                htmlType="submit"
                loading={isSaving}
                type="primary"
              >
                Сохранить профиль
              </Button>
            </div>
          </form>
        ) : (
          <dl className={styles.fields}>
            {fields.map((field) => (
              <div
                className={'rows' in field ? styles.wideField : styles.field}
                key={field.name}
              >
                <dt>{field.label}</dt>
                <dd className={styles.value}>{profile[field.name] || '—'}</dd>
              </div>
            ))}
          </dl>
        ))}
    </section>
  );
};
