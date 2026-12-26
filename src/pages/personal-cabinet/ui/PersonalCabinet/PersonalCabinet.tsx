import { Navigate, useLocation } from 'react-router';

import { useAuth } from '@/entities/auth/model/use-auth';
import { Role } from '@/entities/role/helpers';
import { getLastCabinetTab } from '@/features/personal-cabinet/model/cabinet-tab';
import { Sidebar } from '@/features/personal-cabinet/ui/Sidebar/Sidebar';
import { Loader } from '@/shared/ui/Loader/Loader';
import { PageMetadata } from '@/shared/ui/PageMetadata/PageMetadata';

import { getTabsForRole } from '../../config/tabs';

import styles from './PersonalCabinet.module.scss';

export default function PersonalCabinet() {
  const authUser = useAuth((state) => state.user);
  const location = useLocation();
  const metadata = <PageMetadata noIndex title="Личный кабинет" />;

  if (!authUser) {
    return (
      <>
        {metadata}
        <Loader />
      </>
    );
  }

  const isStaff = new Role(authUser.roles).isStaff();
  const tabs = getTabsForRole(isStaff ? 'psychologist' : 'user');
  const searchParams = new URLSearchParams(location.search);
  const requestedTab = searchParams.get('tab');
  const tabId = requestedTab ?? getLastCabinetTab(authUser.id);
  const activeTab = tabs.find((tab) => tab.id === tabId) ?? tabs[0];

  if (requestedTab !== activeTab.id) {
    searchParams.set('tab', activeTab.id);
    const locationState: unknown = location.state;
    return (
      <>
        {metadata}
        <Navigate
          replace
          state={locationState}
          to={{ search: `?${searchParams}`, hash: location.hash }}
        />
      </>
    );
  }

  return (
    <div className={styles.layout}>
      {metadata}
      <div className={styles.sidebarWrapper}>
        <Sidebar activeTab={activeTab.id} tabs={tabs} user={authUser} />
      </div>

      <div className={styles.mainContent}>{activeTab.render(authUser)}</div>
    </div>
  );
}
