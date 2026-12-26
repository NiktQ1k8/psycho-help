import { useNavigate, useSearchParams } from 'react-router';

import { ModalWindow } from '@/features/auth/ui/ModalWindow/ModalWindow';
import { SLUG } from '@/shared/config/slug';
import { PageMetadata } from '@/shared/ui/PageMetadata/PageMetadata';

export default function ResetPassword() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  return (
    <>
      <PageMetadata noIndex title="Восстановление пароля" />
      <ModalWindow
        initialView="change"
        isOpen
        onClose={() => navigate(SLUG.MAIN, { replace: true })}
        resetToken={params.get('token') || ''}
      />
    </>
  );
}
