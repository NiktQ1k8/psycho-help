import { PageMetadata } from '@/shared/ui/PageMetadata/PageMetadata';
import { Contacts } from '@/widgets/Contacts/ui/Contacts/Contacts';

import { MainDetails } from '../MainDetails/MainDetails';
import { MainHero } from '../MainHero/MainHero';
import { MainReasons } from '../MainReasons/MainReasons';
import { MainSchedule } from '../MainSchedule/MainSchedule';

import styles from './Main.module.scss';

export default function Main() {
  return (
    <div className={styles.wrapper}>
      <PageMetadata />
      <MainHero />
      <MainReasons />
      <MainDetails />
      <MainSchedule />
      <Contacts />
    </div>
  );
}
