import { Link } from 'react-router-dom';

import { getUserFullName } from '@/entities/auth/model/user-name';
import type { TTherapist } from '@/entities/therapist/types';
import altPhoto from '@/shared/assets/images/altPhotos/User_Accounts_alt.png';
import { SLUG } from '@/shared/config/slug';
import { getImageSrc } from '@/shared/lib/get-image-src';

import styles from './PsychologistCard.module.scss';

interface IPsychologistCardProps {
  psychologist: TTherapist;
}

export const PsychologistCard = ({ psychologist }: IPsychologistCardProps) => (
  <Link className={styles.root} to={`${SLUG.PSYCHOLOGISTS}/${psychologist.id}`}>
    <img
      className={styles.photo}
      alt=""
      loading="lazy"
      onError={({ currentTarget }) => {
        if (currentTarget.getAttribute('src') !== altPhoto) {
          currentTarget.src = altPhoto;
        }
      }}
      src={psychologist.photo ? getImageSrc(psychologist.photo) : altPhoto}
    />
    <div className={styles.info}>
      <h3 className={styles.name}>{getUserFullName(psychologist)}</h3>
      {psychologist.qualification && (
        <p className={styles.speciality}>{psychologist.qualification}</p>
      )}
      {psychologist.experience && (
        <p className={styles.experience}>Опыт: {psychologist.experience}</p>
      )}
      {psychologist.consult_areas && (
        <div className={styles.consultation}>
          <p className={styles.consultationLabel}>С чем работает</p>
          <p className={styles.consultationAreas}>
            {psychologist.consult_areas}
          </p>
        </div>
      )}
    </div>
  </Link>
);
