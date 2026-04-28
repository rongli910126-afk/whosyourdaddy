import { Layout } from 'tdesign-react';
import { Outlet } from 'react-router-dom';
import AppHeader from './AppHeader';
import AppSider from './AppSider';
import styles from './MainLayout.module.css';

const { Content } = Layout;

export default function MainLayout() {
  return (
    <Layout className={styles.root}>
      <AppSider />
      <Layout className={styles.body}>
        <AppHeader />
        <Content className={styles.content}>
          <div className={styles.contentInner}>
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  );
}
