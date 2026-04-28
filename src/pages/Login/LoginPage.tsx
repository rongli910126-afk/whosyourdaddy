import { useEffect, useMemo, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Button, Form, Input, MessagePlugin, Radio, Select, Tabs } from 'tdesign-react';
import type { FormProps, SubmitContext } from 'tdesign-react';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { MoonIcon, SunnyIcon } from 'tdesign-icons-react';
import type { UserRole } from '@/types';
import styles from './LoginPage.module.css';

const { FormItem } = Form;
const { TabPanel } = Tabs;

interface LoginValues {
  username?: string;
  password?: string;
}

interface RegisterValues {
  username?: string;
  password?: string;
  confirmPassword?: string;
  name?: string;
  role?: UserRole;
  department?: string;
}

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, register, isAuthenticated, user } = useAuth();
  const { mode, toggle } = useTheme();
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [loading, setLoading] = useState(false);

  const homePath = useMemo(() => {
    if (!user) return '/login';
    return user.role === 'admin' ? '/admin/dashboard' : '/employee/dashboard';
  }, [user]);

  useEffect(() => {
    if (isAuthenticated) navigate(homePath, { replace: true });
  }, [isAuthenticated, homePath, navigate]);

  if (isAuthenticated) {
    return <Navigate to={homePath} replace />;
  }

  const onLoginSubmit: FormProps['onSubmit'] = (ctx: SubmitContext) => {
    if (ctx.validateResult !== true) return;
    const values = ctx.fields as LoginValues;
    if (!values.username || !values.password) return;
    setLoading(true);
    const result = login(values.username, values.password);
    setLoading(false);
    if (!result.ok) {
      MessagePlugin.error(result.message ?? '登录失败');
      return;
    }
    MessagePlugin.success('登录成功');
  };

  const onRegisterSubmit: FormProps['onSubmit'] = (ctx: SubmitContext) => {
    if (ctx.validateResult !== true) return;
    const values = ctx.fields as RegisterValues;
    if (!values.username || !values.password || !values.name || !values.role) return;
    if (values.password !== values.confirmPassword) {
      MessagePlugin.error('两次输入的密码不一致');
      return;
    }
    setLoading(true);
    const result = register({
      username: values.username,
      password: values.password,
      name: values.name,
      role: values.role,
      department: values.department,
    });
    setLoading(false);
    if (!result.ok) {
      MessagePlugin.error(result.message ?? '注册失败');
      return;
    }
    MessagePlugin.success('注册成功，已自动登录');
  };

  return (
    <div className={styles.page}>
      <button
        type="button"
        className={styles.themeToggle}
        onClick={toggle}
        aria-label="切换主题"
        title={mode === 'dark' ? '切换为亮色模式' : '切换为暗黑模式'}
      >
        {mode === 'dark' ? <SunnyIcon size="18" /> : <MoonIcon size="18" />}
      </button>

      <div className={styles.brandSide}>
        <div className={styles.brandInner}>
          <div className={styles.brandLogo}>
            <svg width="48" height="48" viewBox="0 0 64 64">
              <defs>
                <linearGradient id="bg" x1="0" x2="1" y1="0" y2="1">
                  <stop offset="0%" stopColor="#fff" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#fff" stopOpacity="0.7" />
                </linearGradient>
              </defs>
              <rect width="64" height="64" rx="14" fill="url(#bg)" />
              <path
                d="M18 22h28v22a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4V22z"
                fill="#0052D9"
                opacity="0.9"
              />
              <path d="M22 18h20a3 3 0 0 1 3 3v3H19v-3a3 3 0 0 1 3-3z" fill="#0052D9" />
            </svg>
          </div>
          <h1 className={styles.brandTitle}>办公用品管理系统</h1>
          <p className={styles.brandSubtitle}>Office Supplies Management Platform</p>
          <ul className={styles.brandFeatures}>
            <li>· 全流程库存管理 · 申领审批闭环</li>
            <li>· 数据可视化仪表盘 · 操作记录可追溯</li>
            <li>· 角色权限隔离 · 现代化暗黑模式</li>
          </ul>
        </div>
        <div className={styles.brandFooter}>
          基于 TDesign React · Vite · localStorage 本地数据
        </div>
      </div>

      <div className={styles.formSide}>
        <div className={styles.formCard}>
          <Tabs value={tab} onChange={(v) => setTab(v as 'login' | 'register')} className={styles.tabs}>
            <TabPanel value="login" label="账号登录">
              <Form
                resetType="initial"
                onSubmit={onLoginSubmit}
                statusIcon={false}
                labelAlign="top"
                className={styles.form}
              >
                <FormItem
                  label="用户名"
                  name="username"
                  rules={[{ required: true, message: '请输入用户名' }]}
                >
                  <Input placeholder="请输入用户名" clearable />
                </FormItem>
                <FormItem
                  label="密码"
                  name="password"
                  rules={[
                    { required: true, message: '请输入密码' },
                    { min: 4, message: '密码至少 4 位' },
                  ]}
                >
                  <Input type="password" placeholder="请输入密码" clearable />
                </FormItem>
                <FormItem className={styles.actions}>
                  <Button theme="primary" type="submit" block size="large" loading={loading}>
                    登 录
                  </Button>
                </FormItem>
              </Form>
              <div className={styles.hint}>
                <div className={styles.hintTitle}>测试账号</div>
                <div>
                  管理员：<code>admin</code> / <code>admin123</code>
                </div>
                <div>
                  员 工：<code>employee</code> / <code>emp123</code>
                </div>
              </div>
            </TabPanel>

            <TabPanel value="register" label="注册新账号">
              <Form
                resetType="initial"
                onSubmit={onRegisterSubmit}
                statusIcon={false}
                labelAlign="top"
                className={styles.form}
                initialData={{ role: 'employee' }}
              >
                <FormItem
                  label="用户名"
                  name="username"
                  rules={[
                    { required: true, message: '请输入用户名' },
                    { min: 3, message: '用户名至少 3 位' },
                  ]}
                >
                  <Input placeholder="登录时使用" clearable />
                </FormItem>
                <FormItem
                  label="姓名"
                  name="name"
                  rules={[{ required: true, message: '请输入姓名' }]}
                >
                  <Input placeholder="真实姓名" clearable />
                </FormItem>
                <FormItem
                  label="密码"
                  name="password"
                  rules={[
                    { required: true, message: '请输入密码' },
                    { min: 4, message: '密码至少 4 位' },
                  ]}
                >
                  <Input type="password" placeholder="设置密码" clearable />
                </FormItem>
                <FormItem
                  label="确认密码"
                  name="confirmPassword"
                  rules={[{ required: true, message: '请再次输入密码' }]}
                >
                  <Input type="password" placeholder="再次输入密码" clearable />
                </FormItem>
                <FormItem
                  label="角色"
                  name="role"
                  rules={[{ required: true, message: '请选择角色' }]}
                >
                  <Radio.Group>
                    <Radio value="employee">普通员工</Radio>
                    <Radio value="admin">系统管理员</Radio>
                  </Radio.Group>
                </FormItem>
                <FormItem label="所在部门" name="department">
                  <Select
                    placeholder="请选择部门（可选）"
                    clearable
                    options={[
                      { label: '行政部', value: '行政部' },
                      { label: '研发部', value: '研发部' },
                      { label: '市场部', value: '市场部' },
                      { label: '运营部', value: '运营部' },
                      { label: '人事部', value: '人事部' },
                      { label: '财务部', value: '财务部' },
                    ]}
                  />
                </FormItem>
                <FormItem className={styles.actions}>
                  <Button theme="primary" type="submit" block size="large" loading={loading}>
                    注册并登录
                  </Button>
                </FormItem>
              </Form>
            </TabPanel>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
