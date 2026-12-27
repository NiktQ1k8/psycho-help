import { Link } from 'react-router';

import { getUserFullName } from '@/entities/auth/model/user-name';
import type { TTherapist } from '@/entities/therapist/types';
import { TherapistPhoto } from '@/entities/therapist/ui/TherapistPhoto/TherapistPhoto';
import { SLUG } from '@/shared/config/slug';

import styles from './PsychologistCard.module.scss';

interface IPsychologistCardProps {
  psychologist: TTherapist;
}

export const PsychologistCard = ({ psychologist }: IPsychologistCardProps) => (
  <Link className={styles.root} to={`${SLUG.PSYCHOLOGISTS}/${psychologist.id}`}>
    <TherapistPhoto
      className={styles.photo}
      key={psychologist.photo}
      loading="lazy"
      photo={psychologist.photo}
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
