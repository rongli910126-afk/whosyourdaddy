import { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as ReTooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import {
  AppIcon,
  CartIcon,
  ErrorCircleIcon,
  TaskCheckedIcon,
} from 'tdesign-icons-react';
import { Tag } from 'tdesign-react';
import dayjs from 'dayjs';
import PageCard from '@/components/PageCard/PageCard';
import StatCard from '@/components/StatCard/StatCard';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { supplyService } from '@/services/supplyService';
import { requisitionService } from '@/services/requisitionService';
import type { Requisition, Supply } from '@/types';
import styles from './DashboardPage.module.css';

const PIE_COLORS = ['#0052D9', '#00A870', '#E37318', '#7C3AED', '#0594FA', '#D54941'];

export default function DashboardPage() {
  const { mode } = useTheme();
  const { isAdmin, user } = useAuth();
  const [supplies, setSupplies] = useState<Supply[]>([]);
  const [requisitions, setRequisitions] = useState<Requisition[]>([]);

  useEffect(() => {
    setSupplies(supplyService.list());
    setRequisitions(requisitionService.list());
  }, []);

  const stats = useMemo(() => {
    const totalSku = supplies.length;
    const totalStock = supplies.reduce((sum, s) => sum + s.stock, 0);
    const lowStock = supplies.filter((s) => s.stock <= s.lowStockThreshold);
    const pending = requisitions.filter((r) => r.status === 'pending');
    const approvedThisMonth = requisitions.filter(
      (r) => r.status === 'approved' && dayjs(r.processedAt).isSame(dayjs(), 'month'),
    );
    return { totalSku, totalStock, lowStock, pending, approvedThisMonth };
  }, [supplies, requisitions]);

  const categoryDist = useMemo(() => {
    const map = new Map<string, number>();
    supplies.forEach((s) => map.set(s.category, (map.get(s.category) ?? 0) + 1));
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [supplies]);

  const topStocks = useMemo(() => {
    return [...supplies]
      .sort((a, b) => b.stock - a.stock)
      .slice(0, 6)
      .map((s) => ({ name: s.name, stock: s.stock, threshold: s.lowStockThreshold }));
  }, [supplies]);

  const isDark = mode === 'dark';
  const axisColor = isDark ? '#8d8d8d' : '#999';
  const gridColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';
  const tooltipBg = isDark ? '#2a2a2b' : '#fff';
  const tooltipBorder = isDark ? '#3d3d3f' : '#e7e7e7';

  return (
    <div className={styles.page}>
      <PageCard
        title={`欢迎回来，${user?.name ?? ''}`}
        description={
          isAdmin
            ? '以下是当前办公用品库存与申领的整体概览'
            : '以下是您可申领办公用品的全局概况，按需提交申领即可'
        }
      >
        <div className={styles.statsGrid}>
          <StatCard
            label="用品种类总数"
            value={stats.totalSku}
            hint="覆盖全部分类，含已上架商品"
            icon={<AppIcon />}
            tone="primary"
          />
          <StatCard
            label="库存总数量"
            value={stats.totalStock}
            hint="按各 SKU 当前剩余数量汇总"
            icon={<TaskCheckedIcon />}
            tone="success"
          />
          <StatCard
            label="低库存预警"
            value={stats.lowStock.length}
            hint={
              stats.lowStock.length > 0
                ? `${stats.lowStock[0].name}${stats.lowStock.length > 1 ? ` 等 ${stats.lowStock.length} 项` : ''} 已低于阈值`
                : '所有用品库存充足'
            }
            icon={<ErrorCircleIcon />}
            tone={stats.lowStock.length > 0 ? 'danger' : 'warning'}
          />
          <StatCard
            label={isAdmin ? '待审批申领' : '本月已通过申领'}
            value={isAdmin ? stats.pending.length : stats.approvedThisMonth.length}
            hint={isAdmin ? '需尽快处理' : '本月通过审批的申领数'}
            icon={<CartIcon />}
            tone="warning"
          />
        </div>
      </PageCard>

      <div className={styles.chartsRow}>
        <PageCard
          title="分类占比"
          description="不同分类下的用品 SKU 分布"
          className={styles.chartCard}
        >
          <div className={styles.chartWrap}>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryDist}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={3}
                  stroke={isDark ? '#1f1f1f' : '#fff'}
                  strokeWidth={2}
                >
                  {categoryDist.map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <ReTooltip
                  contentStyle={{
                    background: tooltipBg,
                    border: `1px solid ${tooltipBorder}`,
                    borderRadius: 8,
                    color: isDark ? '#fff' : '#1f1f1f',
                  }}
                />
                <Legend
                  iconType="circle"
                  wrapperStyle={{ fontSize: 12, color: axisColor }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </PageCard>

        <PageCard
          title="库存 Top 6"
          description="当前库存最充足的 6 类用品"
          className={styles.chartCard}
        >
          <div className={styles.chartWrap}>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topStocks} margin={{ top: 16, right: 24, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="barFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0052d9" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="#0594fa" stopOpacity={0.7} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke={gridColor} strokeDasharray="4 4" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: axisColor, fontSize: 12 }}
                  tickLine={false}
                  axisLine={{ stroke: gridColor }}
                  interval={0}
                />
                <YAxis
                  tick={{ fill: axisColor, fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                />
                <ReTooltip
                  cursor={{ fill: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)' }}
                  contentStyle={{
                    background: tooltipBg,
                    border: `1px solid ${tooltipBorder}`,
                    borderRadius: 8,
                    color: isDark ? '#fff' : '#1f1f1f',
                  }}
                />
                <Bar dataKey="stock" fill="url(#barFill)" radius={[8, 8, 0, 0]} maxBarSize={42} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </PageCard>
      </div>

      <PageCard
        title="低库存预警清单"
        description="低于设置阈值的用品，建议及时补充"
      >
        {stats.lowStock.length === 0 ? (
          <div className={styles.emptyState}>当前所有用品库存充足，无需补充</div>
        ) : (
          <div className={styles.alertGrid}>
            {stats.lowStock.map((s) => (
              <div key={s.id} className={styles.alertItem}>
                <div className={styles.alertHead}>
                  <span className={styles.alertName}>{s.name}</span>
                  <Tag size="small" theme="danger" variant="light">
                    {s.category}
                  </Tag>
                </div>
                <div className={styles.alertMeta}>
                  <span>当前库存</span>
                  <strong className={styles.alertStock}>
                    {s.stock} {s.unit}
                  </strong>
                </div>
                <div className={styles.alertBar}>
                  <div
                    className={styles.alertBarFill}
                    style={{
                      width: `${Math.min(100, Math.max(8, (s.stock / Math.max(s.lowStockThreshold, 1)) * 100))}%`,
                    }}
                  />
                </div>
                <div className={styles.alertFoot}>
                  阈值 {s.lowStockThreshold} {s.unit} · 存放 {s.location}
                </div>
              </div>
            ))}
          </div>
        )}
      </PageCard>
    </div>
  );
}
