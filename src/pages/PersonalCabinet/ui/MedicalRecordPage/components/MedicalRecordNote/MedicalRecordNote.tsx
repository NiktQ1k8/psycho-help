import { useIsMutating, useMutation } from '@tanstack/react-query';
import { Alert, Button } from 'antd';
import { isAxiosError } from 'axios';
import { type SubmitEvent, useId } from 'react';

import { useAuth } from '@/entities/auth/model/useAuth';
import { medicalRecordMutations } from '@/entities/medical-record/queries';
import type { TMedicalRecord } from '@/entities/medical-record/types';
import { useMedicalNoteDrafts } from '@/features/personal-cabinet/model/medical-note-drafts';
import { getRequestErrorMessage } from '@/shared/api/errors';
import EditIcon from '@/shared/assets/images/cabinet/edit.svg?react';
import { ButtonLink } from '@/shared/ui/button-link/ButtonLink';

import styles from './MedicalRecordNote.module.scss';

interface IMedicalRecordNoteProps {
  record: TMedicalRecord;
  staffId: string;
  isRefreshing: boolean;
  onRefresh: () => void;
}

export const MedicalRecordNote = ({
  record,
  staffId,
  isRefreshing,
  onRefresh,
}: IMedicalRecordNoteProps) => {
  const titleId = useId();
  const { id, note, note_version: version } = record;
  const draft = useMedicalNoteDrafts((state) => state.drafts[id]);
  const setDraft = useMedicalNoteDrafts((state) => state.setDraft);
  const clearDraft = useMedicalNoteDrafts((state) => state.clearDraft);
  const mutationOptions = medicalRecordMutations.updateNote(staffId, id);
  const isSaving =
    useIsMutating({ mutationKey: mutationOptions.mutationKey }) > 0;
  const mutation = useMutation({
    ...mutationOptions,
    onSuccess: async (...args) => {
      await mutationOptions.onSuccess?.(...args);
      const [, submitted] = args;
      const currentDraft = useMedicalNoteDrafts.getState().drafts[id];
      if (
        useAuth.getState().user?.id === staffId &&
        currentDraft?.version === submitted.note_version &&
        currentDraft.text === (submitted.note ?? '')
      ) {
        clearDraft(id);
      }
    },
  });

  const hasNewVersion = !!draft && draft.version !== version;
  const hasConflict =
    isAxiosError(mutation.error) && mutation.error.response?.status === 409;
  const savedText = note || 'Заметок пока нет';

  const save = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft || isSaving || hasNewVersion || hasConflict) return;
    mutation.mutate({
      note: draft.text === '' ? null : draft.text,
      note_version: draft.version,
    });
  };

  return (
    <section className={styles.section} aria-labelledby={titleId}>
      <h2 className={styles.title} id={titleId}>
        Заметки о консультируемом
      </h2>
      {draft ? (
        <form className={styles.form} onSubmit={save}>
          {hasNewVersion && !isSaving ? (
            <Alert
              description={
                <>
                  <p>Проверьте актуальную заметку. Ваш черновик сохранён.</p>
                  <p className={styles.text}>{savedText}</p>
                  <Button
                    onClick={() => {
                      setDraft(id, { ...draft, version });
                      mutation.reset();
                    }}
                  >
                    Продолжить с новой версией
                  </Button>
                </>
              }
              showIcon
              title="Заметка изменилась на сервере"
              type="warning"
            />
          ) : hasConflict ? (
            <Alert
              action={
                <Button loading={isRefreshing} onClick={onRefresh}>
                  Обновить
                </Button>
              }
              showIcon
              title={
                isRefreshing
                  ? 'Загружаем актуальную заметку'
                  : 'Не удалось получить актуальную заметку. Обновите её и проверьте правки.'
              }
              type="warning"
            />
          ) : mutation.isError ? (
            <Alert
              description={getRequestErrorMessage(
                mutation.error,
                'Повторите сохранение. Ваш черновик сохранён.',
              )}
              showIcon
              title="Не удалось сохранить заметку"
              type="error"
            />
          ) : null}
          <textarea
            className={styles.input}
            aria-labelledby={titleId}
            disabled={isSaving}
            placeholder="Напишите заметку"
            rows={4}
            value={draft.text}
            onChange={(event) =>
              setDraft(id, { ...draft, text: event.target.value })
            }
          />
          <div className={styles.actions}>
            <Button
              className={styles.action}
              danger
              disabled={isSaving}
              size="large"
              variant="filled"
              onClick={() => {
                clearDraft(id);
                mutation.reset();
              }}
            >
              Отменить
            </Button>
            <ButtonLink
              className={styles.action}
              aria-busy={isSaving}
              disabled={
                isSaving ||
                hasNewVersion ||
                hasConflict ||
                draft.text === (note ?? '')
              }
              type="submit"
            >
              {isSaving ? 'Сохраняем…' : 'Сохранить'}
            </ButtonLink>
          </div>
        </form>
      ) : (
        <>
          <p className={styles.text}>{savedText}</p>
          <div className={styles.actions}>
            <Button
              icon={<EditIcon aria-hidden height={24} width={24} />}
              type="link"
              onClick={() => setDraft(id, { text: note ?? '', version })}
            >
              Редактировать
            </Button>
          </div>
        </>
      )}
    </section>
  );
};
