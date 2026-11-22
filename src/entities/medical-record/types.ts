import type { TAppointment } from '@/entities/appointment/types';
import type { TUser } from '@/entities/auth/types';

export type TMedicalAppointment = TAppointment & {
  psychologist_comment: string | null;
};

export type TMedicalRecordPreview = {
  id: string;
  user: TUser;
  note: string | null;
};

export type TMedicalRecordNote = {
  note: string | null;
  note_version: number;
};

export type TMedicalRecord = TMedicalRecordPreview &
  TMedicalRecordNote & {
    next_appointment: TMedicalAppointment | null;
    completed_appointments: TMedicalAppointment[];
    tests_count: number;
    surveys_count: number;
  };

export type TMedicalTestAttemptsParams = { skip?: number; take?: number };
