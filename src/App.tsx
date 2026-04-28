import { ConfigProvider } from 'tdesign-react';
import zhCN from 'tdesign-react/es/locale/zh_CN';
import AppRoutes from './routes';

export default function App() {
  return (
    <ConfigProvider globalConfig={zhCN}>
      <AppRoutes />
    </ConfigProvider>
  );
}
