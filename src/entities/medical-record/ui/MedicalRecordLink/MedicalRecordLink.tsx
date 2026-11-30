import { clsx } from 'clsx';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

import { SLUG } from '@/shared/config/slug';

import styles from './MedicalRecordLink.module.scss';

interface IMedicalRecordLinkProps {
  patientId: string;
  children: ReactNode;
  className?: string;
  enabled?: boolean;
}

export const MedicalRecordLink = ({
  patientId,
  children,
  className,
  enabled = true,
}: IMedicalRecordLinkProps) =>
  enabled ? (
    <Link
      className={clsx(styles.link, className)}
      state={{ fromAppointment: true }}
      to={`${SLUG.CABINET_MEDICAL_RECORD}/${patientId}`}
    >
      {children}
    </Link>
  ) : (
    <span className={className}>{children}</span>
  );
