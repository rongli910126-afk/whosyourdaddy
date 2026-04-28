import { Button } from 'tdesign-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import styles from './NotFoundPage.module.css';

export default function NotFoundPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const goHome = () => {
    if (!isAuthenticated) return navigate('/login', { replace: true });
    navigate(user?.role === 'admin' ? '/admin/dashboard' : '/employee/dashboard', { replace: true });
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.code}>404</div>
      <div className={styles.title}>页面走丢了</div>
      <div className={styles.desc}>您访问的页面不存在或已被移除</div>
      <Button theme="primary" onClick={goHome}>
        返回首页
      </Button>
    </div>
  );
}
