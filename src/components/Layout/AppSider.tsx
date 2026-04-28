import { useMemo } from 'react';
import type { ReactElement } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Layout, Menu } from 'tdesign-react';
import {
  ChartIcon,
  HistoryIcon,
  CartIcon,
  TaskCheckedIcon,
  AppIcon,
  ViewListIcon,
} from 'tdesign-icons-react';
import { useAuth } from '@/contexts/AuthContext';
import styles from './AppSider.module.css';

const { Aside } = Layout;
const { MenuItem } = Menu;

interface MenuConfig {
  path: string;
  label: string;
  icon: ReactElement;
}

export default function AppSider() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAdmin } = useAuth();

  const menus = useMemo<MenuConfig[]>(() => {
    if (isAdmin) {
      return [
        { path: '/admin/dashboard', label: '数据仪表盘', icon: <ChartIcon /> },
        { path: '/admin/supplies', label: '用品信息管理', icon: <AppIcon /> },
        { path: '/admin/approval', label: '申领审批', icon: <TaskCheckedIcon /> },
        { path: '/admin/history', label: '历史申领记录', icon: <HistoryIcon /> },
      ];
    }
    return [
      { path: '/employee/dashboard', label: '数据仪表盘', icon: <ChartIcon /> },
      { path: '/employee/requisition', label: '用品申领', icon: <CartIcon /> },
      { path: '/employee/my-requisitions', label: '我的申领', icon: <ViewListIcon /> },
    ];
  }, [isAdmin]);

  const activeKey = menus.find((m) => location.pathname.startsWith(m.path))?.path ?? menus[0].path;

  return (
    <Aside className={styles.sider} width="232px">
      <div className={styles.brand}>
        <div className={styles.logo} aria-hidden>
          <svg width="22" height="22" viewBox="0 0 64 64">
            <defs>
              <linearGradient id="lg" x1="0" x2="1" y1="0" y2="1">
                <stop offset="0%" stopColor="#0052D9" />
                <stop offset="100%" stopColor="#00A870" />
              </linearGradient>
            </defs>
            <rect width="64" height="64" rx="14" fill="url(#lg)" />
            <path
              d="M18 22h28v22a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4V22z"
              fill="#fff"
              opacity="0.95"
            />
            <path d="M22 18h20a3 3 0 0 1 3 3v3H19v-3a3 3 0 0 1 3-3z" fill="#fff" />
          </svg>
        </div>
        <div className={styles.title}>
          <div className={styles.titleMain}>办公用品管理</div>
          <div className={styles.titleSub}>Office Supplies System</div>
        </div>
      </div>

      <Menu
        value={activeKey}
        onChange={(value) => navigate(String(value))}
        className={styles.menu}
        theme="light"
      >
        {menus.map((m) => (
          <MenuItem key={m.path} value={m.path} icon={m.icon}>
            {m.label}
          </MenuItem>
        ))}
      </Menu>

      <div className={styles.footerHint}>v1.0.0 · 本地存储驱动</div>
    </Aside>
  );
}
