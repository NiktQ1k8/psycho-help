import { useState } from 'react';
import { createPortal } from 'react-dom';

import type { TModalWindowProps } from '@/features/auth/model/modal-types';

import { ModalChangePassword } from '../ModalChangePassword/ModalChangePassword';
import { ModalForgotPassword } from '../ModalForgotPassword/ModalForgotPassword';
import { ModalLogin } from '../ModalLogin/ModalLogin';
import { ModalRegistration } from '../ModalRegistration/ModalRegistration';

import styles from '../../ModalWindow.module.scss';

const dialogLabels = {
  log: 'Вход',
  reg: 'Регистрация',
  forgot: 'Восстановление пароля',
  change: 'Восстановление пароля',
};

const openDialog = (dialog: HTMLDialogElement | null) => {
  if (!dialog) return;
  dialog.showModal();
  return () => dialog.close();
};

export const ModalContent = ({
  isOpen,
  onClose,
  initialView = 'log',
  resetToken,
}: TModalWindowProps) => {
  const [modalWindow, setModalWindow] = useState(initialView);

  const handleSetModalOpen = (open: boolean) => {
    if (!open) onClose();
  };

  const renderContent = () => {
    if (modalWindow === 'log') {
      return (
        <ModalLogin
          isOpen={isOpen}
          setModalOpen={handleSetModalOpen}
          setWindow={setModalWindow}
        />
      );
    }
    if (modalWindow === 'reg') {
      return (
        <ModalRegistration
          isOpen={isOpen}
          setModalOpen={handleSetModalOpen}
          setWindow={setModalWindow}
        />
      );
    }
    if (modalWindow === 'forgot') {
      return (
        <ModalForgotPassword
          isOpen={isOpen}
          setModalOpen={handleSetModalOpen}
          setWindow={setModalWindow}
        />
      );
    }
    return (
      <ModalChangePassword
        isOpen={isOpen}
        setModalOpen={handleSetModalOpen}
        setWindow={setModalWindow}
        token={resetToken}
      />
    );
  };

  return createPortal(
    <dialog
      className={styles.dialog}
      aria-label={dialogLabels[modalWindow]}
      key={modalWindow}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      ref={openDialog}
    >
      {renderContent()}
    </dialog>,
    document.body,
  );
};
