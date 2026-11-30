import { useNavigate, useSearchParams } from 'react-router-dom';

import { ModalWindow } from '@/features/auth/ui/ModalWindow/ModalWindow';
import { SLUG } from '@/shared/config/slug';

export const ResetPassword = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  return (
    <ModalWindow
      initialView="change"
      isOpen
      onClose={() => navigate(SLUG.MAIN, { replace: true })}
      resetToken={params.get('token') || ''}
    />
  );
};
