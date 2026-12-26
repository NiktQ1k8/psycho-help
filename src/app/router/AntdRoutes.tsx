import { App as AntdApp, ConfigProvider } from 'antd';
import ru_RU from 'antd/locale/ru_RU';
import { Outlet } from 'react-router';

import { getAntdTheme } from '@/app/theme/antd-theme';
import { useTheme } from '@/shared/hooks/use-theme';

export default function AntdRoutes() {
  const { currentTheme } = useTheme();
  const themeConfig = getAntdTheme(currentTheme === 'dark');

  return (
    <ConfigProvider locale={ru_RU} theme={themeConfig}>
      <AntdApp component={false}>
        <Outlet />
      </AntdApp>
    </ConfigProvider>
  );
}
