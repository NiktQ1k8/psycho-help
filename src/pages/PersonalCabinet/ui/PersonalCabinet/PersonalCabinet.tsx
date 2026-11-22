import { useSearchParams } from 'react-router-dom';

import { useAuth } from '@/entities/auth/model/useAuth';
import { Role } from '@/entities/role/helpers';
import { Sidebar } from '@/features/personal-cabinet/ui/Sidebar/Sidebar';
import { Loader } from '@/shared/ui/loader/loader';

import { getTabsForRole } from '../../config/tabs';

import styles from './PersonalCabinet.module.scss';

export const PersonalCabinet = () => {
  const authUser = useAuth((state) => state.user);
  const [searchParams] = useSearchParams();

  const isStaff = new Role(authUser?.roles ?? []).isStaff();
  const tabs = getTabsForRole(isStaff ? 'psychologist' : 'user');
  const activeTab =
    tabs.find((tab) => tab.id === searchParams.get('tab')) ?? tabs[0];

  if (!authUser) {
    return <Loader />;
  }

  return (
    <div className={styles.layout}>
      <div className={styles.sidebarWrapper}>
        <Sidebar activeTab={activeTab.id} tabs={tabs} user={authUser} />
      </div>

      <main className={styles.mainContent}>{activeTab.render(authUser)}</main>
    </div>
  );
};
