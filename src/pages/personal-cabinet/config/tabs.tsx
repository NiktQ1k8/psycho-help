import type { ReactNode } from 'react';

import type { TUser } from '@/entities/auth/types';
import { AppointmentForm } from '@/features/personal-cabinet/ui/AppointmentForm/AppointmentForm';
import { PersonalData } from '@/features/personal-cabinet/ui/PersonalData/PersonalData';
import { MedicalRecords } from '@/pages/personal-cabinet/ui/MedicalRecords/MedicalRecords';
import { PsychologistAppointments } from '@/pages/personal-cabinet/ui/PsychologistAppointments/PsychologistAppointments';

import { PsychologistDashboard } from '../ui/PsychologistDashboard/PsychologistDashboard';
import { UserDashboard } from '../ui/UserDashboard/UserDashboard';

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

type TTabList = readonly [ITabConfig, ...ITabConfig[]];

const roleBasedTabs: Record<'user' | 'psychologist', TTabList> = {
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
      render: (user) => <PsychologistAppointments user={user} />,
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

export function getTabsForRole(role: 'user' | 'psychologist'): TTabList {
  return roleBasedTabs[role];
}
