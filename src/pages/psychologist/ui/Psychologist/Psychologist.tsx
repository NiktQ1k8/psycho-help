import { useQuery } from '@tanstack/react-query';
import { Result } from 'antd';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';

import { useSessionCheck } from '@/entities/auth/model/session-check-context';
import { useAuth } from '@/entities/auth/model/use-auth';
import { getUserFullName } from '@/entities/auth/model/user-name';
import { therapistQueries } from '@/entities/therapist/queries';
import { ModalWindow } from '@/features/auth/ui/ModalWindow/ModalWindow';
import { useAppointmentBooking } from '@/features/personal-cabinet/model/appointment-booking';
import { getRequestErrorMessage } from '@/shared/api/errors';
import altPhoto from '@/shared/assets/images/altPhotos/User_Accounts_alt.png';
import { SLUG } from '@/shared/config/slug';
import { getImageSrc } from '@/shared/lib/get-image-src';
import { Breadcrumbs } from '@/shared/ui/Breadcrumbs/Breadcrumbs';
import { ButtonLink } from '@/shared/ui/ButtonLink/ButtonLink';
import { Loader } from '@/shared/ui/Loader/Loader';
import { PageMetadata } from '@/shared/ui/PageMetadata/PageMetadata';

import styles from './Psychologist.module.scss';

const PROFILE_SECTIONS = [
  { field: 'education', label: 'Образование' },
  { field: 'description', label: 'О себе' },
  { field: 'short_description', label: 'Подходы в работе' },
] as const;

type TProfileField = (typeof PROFILE_SECTIONS)[number]['field'];

export default function Psychologist() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [selectedSection, setSelectedSection] = useState<TProfileField>();
  const { isSessionLoading } = useSessionCheck();
  const query = useQuery(therapistQueries.byId(id));
  const psychologist = query.data;
  const fullName = psychologist ? getUserFullName(psychologist) : '';
  const metadata = <PageMetadata title={fullName || 'Психолог'} />;

  if (query.isPending && id) {
    return (
      <>
        {metadata}
        <Loader />
      </>
    );
  }

  if (!psychologist) {
    return (
      <>
        {metadata}
        <Result
          extra={[
            <ButtonLink
              key="catalog"
              to={SLUG.PSYCHOLOGISTS}
              variant="secondary"
            >
              К списку психологов
            </ButtonLink>,
            id && (
              <ButtonLink
                disabled={query.isFetching}
                key="retry"
                onClick={() => {
                  void query.refetch();
                }}
              >
                Повторить загрузку
              </ButtonLink>
            ),
          ]}
          status="error"
          subTitle={getRequestErrorMessage(
            query.error,
            'Попробуйте загрузить страницу ещё раз или вернитесь к списку.',
          )}
          title="Не удалось загрузить профиль психолога"
        />
      </>
    );
  }

  const office = psychologist.office.trim();
  const isOnlineOnly = !office || office.toLowerCase() === 'онлайн';
  const consultAreas = [
    ...new Set(
      psychologist.consult_areas
        .split(',')
        .map((area) => area.trim())
        .filter(Boolean),
    ),
  ];
  const sections = PROFILE_SECTIONS.filter(({ field }) =>
    psychologist[field].trim(),
  );
  const section =
    sections.find(({ field }) => field === selectedSection) ?? sections[0];

  const book = () => {
    const { user } = useAuth.getState();
    if (!user) {
      setIsLoginOpen(true);
      return;
    }
    if (user.roles.some(({ code }) => code !== 'user')) {
      navigate(SLUG.CABINET);
      return;
    }

    const booking = useAppointmentBooking.getState();
    if (!booking.createdAppointmentId) {
      if (isOnlineOnly && booking.appointment.type === 'Offline') {
        booking.setType('Online');
      } else if (
        booking.selectedOffices.length > 0 &&
        !booking.selectedOffices.includes(psychologist.office)
      ) {
        booking.setSelectedOffices([]);
      }
      if (booking.appointment.psychologist_id !== psychologist.id) {
        booking.setAppointment({
          psychologist_id: psychologist.id,
          scheduled_time: undefined,
          venue: undefined,
        });
      }
    }
    navigate(`${SLUG.CABINET}?tab=userAppointments`);
  };

  return (
    <article className={styles.root}>
      {metadata}
      <Breadcrumbs
        current={fullName}
        items={[{ label: 'Психологи', to: SLUG.PSYCHOLOGISTS }]}
      />
      <div className={styles.profile}>
        <div className={styles.mainInfo}>
          <div className={styles.photoColumn}>
            <img
              className={styles.photo}
              alt=""
              onError={({ currentTarget }) => {
                if (currentTarget.getAttribute('src') !== altPhoto) {
                  currentTarget.src = altPhoto;
                }
              }}
              src={
                psychologist.photo ? getImageSrc(psychologist.photo) : altPhoto
              }
            />
            <ButtonLink
              className={styles.bookingButton}
              disabled={isSessionLoading}
              onClick={book}
            >
              Записаться
            </ButtonLink>
          </div>
          <div className={styles.info}>
            <div className={styles.infoBlock}>
              <h1 className={styles.name}>{fullName}</h1>
              {psychologist.qualification && (
                <p className={styles.qual}>{psychologist.qualification}</p>
              )}
              {psychologist.experience && (
                <p className={styles.exp}>Опыт: {psychologist.experience}</p>
              )}
            </div>
            <div className={styles.infoBlock}>
              <p className={styles.qual}>
                {isOnlineOnly ? 'Принимает онлайн' : 'Принимает лично и онлайн'}
              </p>
              {!isOnlineOnly && <p className={styles.office}>{office}</p>}
            </div>
            {consultAreas.length > 0 && (
              <div className={styles.infoBlock}>
                <h2 className={styles.qual}>С чем поможет</h2>
                <ul className={styles.consultAreas} role="list">
                  {consultAreas.map((area) => (
                    <li className={styles.consultArea} key={area}>
                      {area}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {section && (
          <>
            <div
              className={styles.infoOptions}
              aria-label="Разделы профиля"
              role="group"
            >
              {sections.map(({ field, label }) => (
                <button
                  className={styles.infoButton}
                  aria-pressed={field === section.field}
                  key={field}
                  onClick={() => setSelectedSection(field)}
                  type="button"
                >
                  {label}
                </button>
              ))}
            </div>
            <p className={styles.sectionText} aria-live="polite">
              {psychologist[section.field]}
            </p>
          </>
        )}
        <ButtonLink
          className={styles.mobileBookingButton}
          disabled={isSessionLoading}
          onClick={book}
        >
          Записаться
        </ButtonLink>
      </div>
      <ModalWindow
        isOpen={isLoginOpen}
        onClose={() => {
          setIsLoginOpen(false);
          if (useAuth.getState().user) book();
        }}
      />
    </article>
  );
}
