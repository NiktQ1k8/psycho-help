import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';

import styles from '../../ModalWindow.module.scss';

interface IModalDialogProps {
  label: string;
  onClose: () => void;
  children: ReactNode;
}

const openDialog = (dialog: HTMLDialogElement | null) => {
  if (!dialog) return;
  dialog.showModal();
  return () => dialog.close();
};

export const ModalDialog = ({ label, onClose, children }: IModalDialogProps) =>
  createPortal(
    <dialog
      className={styles.dialog}
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      ref={openDialog}
    >
      {children}
    </dialog>,
    document.body,
  );
