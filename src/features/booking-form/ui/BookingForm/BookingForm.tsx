import { clsx } from 'clsx';
import { useId, useState } from 'react';
import { useNavigate } from 'react-router';

import { useSessionCheck } from '@/entities/auth/model/session-check-context';
import { useAuth } from '@/entities/auth/model/use-auth';
import { ModalWindow } from '@/features/auth/ui/ModalWindow/ModalWindow';
import { useAppointmentBooking } from '@/features/personal-cabinet/model/appointment-booking';
import { SLUG } from '@/shared/config/slug';
import { ButtonLink } from '@/shared/ui/ButtonLink/ButtonLink';

import OfflineIcon from '../../assets/offline.svg?react';
import OnlineIcon from '../../assets/online.svg?react';

import styles from './BookingForm.module.scss';

export const BookingForm = () => {
  const formatName = useId();
  const landingFormat = useAppointmentBooking((state) => state.landingFormat);
  const setFormat = useAppointmentBooking((state) => state.setLandingFormat);
  const format = landingFormat === 'Online' ? 'online' : 'offline';
  const [isModalOpen, setIsModalOpen] = useState(false);
  const isAuth = useAuth((state) => state.isAuth);
  const { isSessionLoading } = useSessionCheck();
  const navigate = useNavigate();

  const goToBooking = () => {
    const roles = useAuth.getState().user?.roles;
    const hasOtherRole = roles?.some(({ code }) => code !== 'user') ?? false;
    navigate(
      hasOtherRole
        ? SLUG.CABINET
        : `${SLUG.CABINET}?tab=userAppointments&format=${format}`,
    );
  };

  const handleBooking = () => {
    if (isAuth) {
      goToBooking();
    } else {
      setIsModalOpen(true);
    }
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    if (useAuth.getState().isAuth) {
      goToBooking();
    }
  };

  return (
    <>
      <div className={styles.root}>
        <fieldset className={styles.options}>
          <legend className={styles.legend}>Формат консультации</legend>
          <label
            className={clsx(
              styles.option,
              format === 'offline' && styles.option__selected,
            )}
          >
            <input
              className={styles.radio}
              checked={format === 'offline'}
              name={formatName}
              onChange={() => setFormat('Offline')}
              type="radio"
              value="offline"
            />
            <OfflineIcon className={styles.icon} aria-hidden />
            <span>лично</span>
          </label>
          <label
            className={clsx(
              styles.option,
              format === 'online' && styles.option__selected,
            )}
          >
            <input
              className={styles.radio}
              checked={format === 'online'}
              name={formatName}
              onChange={() => setFormat('Online')}
              type="radio"
              value="online"
            />
            <OnlineIcon className={styles.icon} aria-hidden />
            <span>онлайн</span>
          </label>
        </fieldset>
        <ButtonLink
          className={styles.submit}
          disabled={isSessionLoading}
          onClick={handleBooking}
        >
          Записаться
        </ButtonLink>
      </div>
      <ModalWindow isOpen={isModalOpen} onClose={handleModalClose} />
    </>
  );
};
