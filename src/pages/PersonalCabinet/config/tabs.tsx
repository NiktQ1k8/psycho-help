import type { ReactNode } from 'react';

import type { TUser } from '@/entities/auth/types';
import { AppointmentForm } from '@/features/personal-cabinet/ui/AppointmentForm/AppointmentForm';
import { PersonalData } from '@/features/personal-cabinet/ui/PersonalData/PersonalData';
import { MedicalRecords } from '@/pages/PersonalCabinet/ui/MedicalRecords/MedicalRecords';
import { PsychologistAppointments } from '@/pages/PersonalCabinet/ui/PsychologistAppointments/PsychologistAppointments';

import { PsychologistDashboard } from '../ui/Dashboard/components/PsychologistDashboard/PsychologistDashboard';
import { UserDashboard } from '../ui/Dashboard/components/UserDashboard/UserDashboard';

export type TTabId =
  | 'main'
  | 'userAppointments'
  | 'psychologistAppointments'
  | 'medicalRecords'
  | 'profile';

export interface ITabConfig {
  id: TTabId;
  label: string;
  render: (user: TUser) => ReactNode;
}

const roleBasedTabs: Record<'user' | 'psychologist', ITabConfig[]> = {
  user: [
    {
      id: 'main',
      label: 'Главная',
      render: (user) => (
        <UserDashboard userName={user.first_name || 'Пользователь'} />
      ),
    },
    {
      id: 'userAppointments',
      label: 'Запись на сессию',
      render: () => <AppointmentForm />,
    },
    {
      id: 'profile',
      label: 'Профиль',
      render: (user) => <PersonalData key={user.id} user={user} />,
    },
  ],
  psychologist: [
    {
      id: 'main',
      label: 'Главная',
      render: () => <PsychologistDashboard />,
    },
    {
      id: 'psychologistAppointments',
      label: 'Записи',
      render: () => <PsychologistAppointments />,
    },
    {
      id: 'profile',
      label: 'Профиль',
      render: (user) => <PersonalData key={user.id} user={user} />,
    },
    {
      id: 'medicalRecords',
      label: 'Карты консультируемых',
      render: (user) => <MedicalRecords staffId={user.id} />,
    },
  ],
};

export function getTabsForRole(role: 'user' | 'psychologist'): ITabConfig[] {
  return roleBasedTabs[role];
}
