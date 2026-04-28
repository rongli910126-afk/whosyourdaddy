import { useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Avatar, Dropdown, Tag, Tooltip } from 'tdesign-react';
import type { DropdownOption } from 'tdesign-react';
import { LogoutIcon, MoonIcon, SunnyIcon, UserIcon } from 'tdesign-icons-react';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import styles from './AppHeader.module.css';

const PATH_TITLE: Record<string, { title: string; subtitle: string }> = {
  '/admin/dashboard': { title: '数据仪表盘', subtitle: '掌握办公用品库存与申领全景' },
  '/admin/supplies': { title: '用品信息管理', subtitle: '维护办公用品的基础数据' },
  '/admin/approval': { title: '申领审批', subtitle: '处理员工的待审批申请' },
  '/admin/history': { title: '历史申领记录', subtitle: '所有申领单的处理记录与追溯' },
  '/employee/dashboard': { title: '数据仪表盘', subtitle: '查看可申领的办公用品概况' },
  '/employee/requisition': { title: '用品申领', subtitle: '浏览并提交办公用品申领' },
  '/employee/my-requisitions': { title: '我的申领', subtitle: '我提交过的全部申领单' },
};

export default function AppHeader() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { mode, toggle } = useTheme();

  const meta = useMemo(() => {
    const match = Object.keys(PATH_TITLE).find((k) => location.pathname.startsWith(k));
    return match ? PATH_TITLE[match] : { title: '办公用品管理系统', subtitle: '' };
  }, [location.pathname]);

  const dropdownOptions: DropdownOption[] = [
    {
      content: '退出登录',
      value: 'logout',
      prefixIcon: <LogoutIcon />,
      theme: 'error',
    },
  ];

  const handleClickMenu = (data: DropdownOption) => {
    if (data.value === 'logout') {
      logout();
      navigate('/login', { replace: true });
    }
  };

  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <div className={styles.titleMain}>{meta.title}</div>
        {meta.subtitle && <div className={styles.titleSub}>{meta.subtitle}</div>}
      </div>

      <div className={styles.right}>
        <Tooltip content={mode === 'dark' ? '切换为亮色模式' : '切换为暗黑模式'} placement="bottom">
          <button
            type="button"
            className={styles.iconButton}
            onClick={toggle}
            aria-label="切换主题"
          >
            {mode === 'dark' ? <SunnyIcon size="20" /> : <MoonIcon size="20" />}
          </button>
        </Tooltip>

        <Dropdown
          options={dropdownOptions}
          onClick={handleClickMenu}
          placement="bottom-right"
          trigger="click"
          minColumnWidth={140}
        >
          <div className={styles.userCard}>
            <Avatar size="32px" icon={<UserIcon />} className={styles.avatar} />
            <div className={styles.userText}>
              <div className={styles.userName}>{user?.name ?? '未登录'}</div>
              <div className={styles.userMeta}>
                <Tag
                  size="small"
                  theme={user?.role === 'admin' ? 'primary' : 'success'}
                  variant="light"
                >
                  {user?.role === 'admin' ? '管理员' : '员工'}
                </Tag>
                {user?.department && <span className={styles.dept}>{user.department}</span>}
              </div>
            </div>
          </div>
        </Dropdown>
      </div>
    </header>
  );
}
