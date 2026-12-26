import { useAuth } from '@/entities/auth/model/use-auth';
import { useCabinetDrafts } from '@/features/personal-cabinet/model/cabinet-drafts';
import { useMedicalNoteDrafts } from '@/features/personal-cabinet/model/medical-note-drafts';
import { usePsychologistView } from '@/features/personal-cabinet/model/psychologist-view';

export const setupCabinetSession = () =>
  useAuth.subscribe(({ user }, { user: previousUser }) => {
    if (user?.id !== previousUser?.id) {
      useMedicalNoteDrafts.setState(
        useMedicalNoteDrafts.getInitialState(),
        true,
      );
    }
    if (user && (!previousUser || user.id === previousUser.id)) return;
    useCabinetDrafts.setState(useCabinetDrafts.getInitialState(), true);
    usePsychologistView.getState().resetView();
  });
