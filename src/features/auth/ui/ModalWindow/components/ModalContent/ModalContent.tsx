import { type ComponentType, lazy, Suspense, useState } from 'react';

import type {
  TAuthModalProps,
  TModalWindowProps,
} from '@/features/auth/model/modal-types';

import { ModalDialog } from '../ModalDialog/ModalDialog';
import { ModalLoadStatus } from '../ModalLoadStatus/ModalLoadStatus';

type TModalFormProps = TAuthModalProps & { token?: string };

const loadForm = (load: () => Promise<ComponentType<TModalFormProps>>) =>
  lazy(() =>
    load().then(
      (Form) => ({ default: Form }),
      () => ({ default: ModalLoadStatus }),
    ),
  );

const forms = {
  log: loadForm(() =>
    import('../ModalLogin/ModalLogin').then((module) => module.ModalLogin),
  ),
  reg: loadForm(() =>
    import('../ModalRegistration/ModalRegistration').then(
      (module) => module.ModalRegistration,
    ),
  ),
  forgot: loadForm(() =>
    import('../ModalForgotPassword/ModalForgotPassword').then(
      (module) => module.ModalForgotPassword,
    ),
  ),
  change: loadForm(() =>
    import('../ModalChangePassword/ModalChangePassword').then(
      (module) => module.ModalChangePassword,
    ),
  ),
};

const dialogLabels = {
  log: 'Вход',
  reg: 'Регистрация',
  forgot: 'Восстановление пароля',
  change: 'Восстановление пароля',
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

  const Form = forms[modalWindow];
  const label = dialogLabels[modalWindow];

  return (
    <Suspense
      fallback={
        <ModalDialog label={label} onClose={onClose}>
          <ModalLoadStatus loading setModalOpen={handleSetModalOpen} />
        </ModalDialog>
      }
    >
      <ModalDialog key={modalWindow} label={label} onClose={onClose}>
        <Form
          isOpen={isOpen}
          setModalOpen={handleSetModalOpen}
          setWindow={setModalWindow}
          token={modalWindow === 'change' ? resetToken : undefined}
        />
      </ModalDialog>
    </Suspense>
  );
};
