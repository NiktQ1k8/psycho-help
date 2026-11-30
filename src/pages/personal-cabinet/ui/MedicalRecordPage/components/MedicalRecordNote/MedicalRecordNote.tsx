import { useIsMutating, useMutation } from '@tanstack/react-query';
import { Alert, Button } from 'antd';
import { isAxiosError } from 'axios';
import { type SubmitEvent, useId } from 'react';

import { useAuth } from '@/entities/auth/model/use-auth';
import { medicalRecordMutations } from '@/entities/medical-record/queries';
import type { TMedicalRecord } from '@/entities/medical-record/types';
import { useMedicalNoteDrafts } from '@/features/personal-cabinet/model/medical-note-drafts';
import { getRequestErrorMessage } from '@/shared/api/errors';
import EditIcon from '@/shared/assets/images/cabinet/edit.svg?react';
import { ButtonLink } from '@/shared/ui/ButtonLink/ButtonLink';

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

  let draftAlert = null;
  if (draft) {
    if (hasNewVersion && !isSaving) {
      draftAlert = (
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
      );
    } else if (hasConflict) {
      draftAlert = (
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
      );
    } else if (mutation.isError) {
      draftAlert = (
        <Alert
          description={getRequestErrorMessage(
            mutation.error,
            'Повторите сохранение. Ваш черновик сохранён.',
          )}
          showIcon
          title="Не удалось сохранить заметку"
          type="error"
        />
      );
    }
  }

  return (
    <section className={styles.section} aria-labelledby={titleId}>
      <h2 className={styles.title} id={titleId}>
        Заметки о консультируемом
      </h2>
      {draft ? (
        <form className={styles.form} onSubmit={save}>
          {draftAlert}
          <textarea
            className={styles.input}
            aria-labelledby={titleId}
            disabled={isSaving}
            onChange={(event) =>
              setDraft(id, { ...draft, text: event.target.value })
            }
            placeholder="Напишите заметку"
            rows={4}
            value={draft.text}
          />
          <div className={styles.actions}>
            <Button
              className={styles.action}
              danger
              disabled={isSaving}
              onClick={() => {
                clearDraft(id);
                mutation.reset();
              }}
              size="large"
              variant="filled"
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
              onClick={() => setDraft(id, { text: note ?? '', version })}
              type="link"
            >
              Редактировать
            </Button>
          </div>
        </>
      )}
    </section>
  );
};
