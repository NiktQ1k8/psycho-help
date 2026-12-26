import { Outlet } from 'react-router';

import { useSessionCheck } from '@/entities/auth/model/session-check-context';
import { Loader } from '@/shared/ui/Loader/Loader';
import { PageMetadata } from '@/shared/ui/PageMetadata/PageMetadata';

export default function SessionRoutes() {
  const { isSessionLoading } = useSessionCheck();
  if (!isSessionLoading) return <Outlet />;

  return (
    <>
      <PageMetadata />
      <Loader />
    </>
  );
}
