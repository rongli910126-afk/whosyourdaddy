import { useEffect, useMemo, useState } from 'react';
import { Button, Input, PrimaryTable, Select, Tag } from 'tdesign-react';
import type { PrimaryTableCol } from 'tdesign-react';
import { RefreshIcon, SearchIcon } from 'tdesign-icons-react';
import dayjs from 'dayjs';
import PageCard from '@/components/PageCard/PageCard';
import StatCard from '@/components/StatCard/StatCard';
import { useAuth } from '@/contexts/AuthContext';
import { requisitionService } from '@/services/requisitionService';
import type { Requisition, RequisitionStatus } from '@/types';
import {
  CheckCircleIcon,
  CloseCircleIcon,
  TaskCheckedIcon,
  TipsIcon,
} from 'tdesign-icons-react';
import styles from './MyRequisitionsPage.module.css';

const STATUS_LABEL: Record<RequisitionStatus, string> = {
  pending: '待审批',
  approved: '已通过',
  rejected: '已拒绝',
};

const STATUS_THEME: Record<RequisitionStatus, 'primary' | 'success' | 'danger' | 'warning'> = {
  pending: 'warning',
  approved: 'success',
  rejected: 'danger',
};

export default function MyRequisitionsPage() {
  const { user } = useAuth();
  const [list, setList] = useState<Requisition[]>([]);
  const [keyword, setKeyword] = useState('');
  const [status, setStatus] = useState<RequisitionStatus | 'all'>('all');
  const [pagination, setPagination] = useState({ current: 1, pageSize: 8 });

  useEffect(() => {
    if (!user) return;
    setList(requisitionService.list({ applicantId: user.id }));
  }, [user]);

  const filtered = useMemo(() => {
    if (!user) return [];
    return requisitionService.list({ applicantId: user.id, keyword, status });
  }, [list, user, keyword, status]);

  const total = filtered.length;
  const pageData = useMemo(() => {
    const start = (pagination.current - 1) * pagination.pageSize;
    return filtered.slice(start, start + pagination.pageSize);
  }, [filtered, pagination]);

  useEffect(() => {
    setPagination((p) => ({ ...p, current: 1 }));
  }, [keyword, status]);

  const counts = useMemo(() => {
    const all = user ? requisitionService.list({ applicantId: user.id }) : [];
    return {
      total: all.length,
      pending: all.filter((r) => r.status === 'pending').length,
      approved: all.filter((r) => r.status === 'approved').length,
      rejected: all.filter((r) => r.status === 'rejected').length,
    };
  }, [list, user]);

  const handleReset = () => {
    setKeyword('');
    setStatus('all');
  };

  const columns: PrimaryTableCol<Requisition>[] = [
    {
      colKey: 'supplyName',
      title: '申领用品',
      width: 160,
      ellipsis: true,
      cell: ({ row }) => <span className={styles.cellName}>{row.supplyName}</span>,
    },
    {
      colKey: 'category',
      title: '分类',
      width: 90,
      cell: ({ row }) => (
        <Tag size="small" variant="light-outline">
          {row.category}
        </Tag>
      ),
    },
    {
      colKey: 'quantity',
      title: '数量',
      width: 80,
      cell: ({ row }) => <strong className={styles.cellQty}>{row.quantity}</strong>,
    },
    {
      colKey: 'reason',
      title: '事由',
      minWidth: 200,
      ellipsis: true,
    },
    {
      colKey: 'status',
      title: '状态',
      width: 110,
      cell: ({ row }) => (
        <Tag size="small" theme={STATUS_THEME[row.status]} variant="light">
          {STATUS_LABEL[row.status]}
        </Tag>
      ),
    },
    {
      colKey: 'appliedAt',
      title: '提交时间',
      width: 160,
      cell: ({ row }) => (
        <span className={styles.muted}>{dayjs(row.appliedAt).format('YYYY-MM-DD HH:mm')}</span>
      ),
    },
    {
      colKey: 'processedByName',
      title: '处理人 / 备注',
      minWidth: 200,
      cell: ({ row }) =>
        row.status === 'pending' ? (
          <span className={styles.muted}>等待管理员处理</span>
        ) : (
          <div>
            <div>{row.processedByName ?? '—'}</div>
            {row.processNote && <div className={styles.note}>{row.processNote}</div>}
          </div>
        ),
    },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.statsGrid}>
        <StatCard
          label="申领总数"
          value={counts.total}
          hint="您累计提交过的申领单"
          icon={<TaskCheckedIcon />}
          tone="primary"
        />
        <StatCard
          label="待审批"
          value={counts.pending}
          hint="等待管理员处理中"
          icon={<TipsIcon />}
          tone="warning"
        />
        <StatCard
          label="已通过"
          value={counts.approved}
          hint="已审批通过的申领"
          icon={<CheckCircleIcon />}
          tone="success"
        />
        <StatCard
          label="已拒绝"
          value={counts.rejected}
          hint="未获批准的申领"
          icon={<CloseCircleIcon />}
          tone="danger"
        />
      </div>

      <PageCard
        title="筛选条件"
        description="按状态、关键字筛选我提交过的申领单"
        extra={
          <Button theme="default" icon={<RefreshIcon />} onClick={handleReset}>
            重置
          </Button>
        }
      >
        <div className={styles.filter}>
          <Input
            value={keyword}
            onChange={(v) => setKeyword(String(v))}
            placeholder="搜索用品名称或事由"
            prefixIcon={<SearchIcon />}
            clearable
            className={styles.search}
          />
          <Select
            value={status}
            onChange={(v) => setStatus(v as RequisitionStatus | 'all')}
            options={[
              { label: '全部状态', value: 'all' },
              { label: '待审批', value: 'pending' },
              { label: '已通过', value: 'approved' },
              { label: '已拒绝', value: 'rejected' },
            ]}
            className={styles.statusSelect}
          />
        </div>
      </PageCard>

      <PageCard title="我的申领记录" description={`共 ${total} 条记录`}>
        <PrimaryTable
          rowKey="id"
          data={pageData}
          columns={columns}
          stripe
          hover
          bordered={false}
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total,
            showJumper: true,
            pageSizeOptions: [8, 12, 20],
            onChange: (info) =>
              setPagination({ current: info.current, pageSize: info.pageSize }),
          }}
          empty="您还没有提交过申领单"
        />
      </PageCard>
    </div>
  );
}
