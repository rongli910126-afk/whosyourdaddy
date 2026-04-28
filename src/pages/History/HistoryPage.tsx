import { useEffect, useMemo, useState } from 'react';
import {
  Button,
  Dialog,
  Input,
  PrimaryTable,
  Select,
  Space,
  Tag,
} from 'tdesign-react';
import type { PrimaryTableCol } from 'tdesign-react';
import { RefreshIcon, SearchIcon } from 'tdesign-icons-react';
import dayjs from 'dayjs';
import PageCard from '@/components/PageCard/PageCard';
import { requisitionService } from '@/services/requisitionService';
import type { Requisition, RequisitionStatus } from '@/types';
import styles from './HistoryPage.module.css';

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

export default function HistoryPage() {
  const [list, setList] = useState<Requisition[]>([]);
  const [keyword, setKeyword] = useState('');
  const [status, setStatus] = useState<RequisitionStatus | 'all'>('all');
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10 });
  const [detail, setDetail] = useState<Requisition | null>(null);

  const reload = () => setList(requisitionService.list());
  useEffect(() => reload(), []);

  const filtered = useMemo(
    () => requisitionService.list({ keyword, status }),
    [list, keyword, status],
  );

  const total = filtered.length;
  const pageData = useMemo(() => {
    const start = (pagination.current - 1) * pagination.pageSize;
    return filtered.slice(start, start + pagination.pageSize);
  }, [filtered, pagination]);

  useEffect(() => {
    setPagination((p) => ({ ...p, current: 1 }));
  }, [keyword, status]);

  const columns: PrimaryTableCol<Requisition>[] = [
    {
      colKey: 'id',
      title: '单号',
      width: 140,
      ellipsis: true,
      cell: ({ row }) => <span className={styles.id}>{row.id}</span>,
    },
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
    },
    {
      colKey: 'applicantName',
      title: '申请人',
      width: 120,
      cell: ({ row }) => (
        <div className={styles.applicant}>
          <div className={styles.applicantName}>{row.applicantName}</div>
          {row.applicantDepartment && (
            <div className={styles.applicantDept}>{row.applicantDepartment}</div>
          )}
        </div>
      ),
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
      colKey: 'processedAt',
      title: '处理时间',
      width: 160,
      cell: ({ row }) => (
        <span className={styles.muted}>
          {row.processedAt ? dayjs(row.processedAt).format('YYYY-MM-DD HH:mm') : '—'}
        </span>
      ),
    },
    {
      colKey: 'actions',
      title: '操作',
      width: 100,
      fixed: 'right',
      cell: ({ row }) => (
        <Button theme="primary" variant="text" size="small" onClick={() => setDetail(row)}>
          查看详情
        </Button>
      ),
    },
  ];

  const handleReset = () => {
    setKeyword('');
    setStatus('all');
  };

  return (
    <div className={styles.page}>
      <PageCard
        title="搜索条件"
        description="按状态、关键字快速筛选历史申领记录"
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
            placeholder="搜索用品、申请人、部门或事由"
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

      <PageCard title="申领历史" description={`共 ${total} 条记录`}>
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
            pageSizeOptions: [10, 20, 50],
            onChange: (info) =>
              setPagination({ current: info.current, pageSize: info.pageSize }),
          }}
          empty="暂无历史记录"
        />
      </PageCard>

      <Dialog
        header="申领详情"
        visible={!!detail}
        onClose={() => setDetail(null)}
        footer={
          <Space>
            <Button theme="primary" onClick={() => setDetail(null)}>
              关闭
            </Button>
          </Space>
        }
        width={560}
        destroyOnClose
        placement="center"
      >
        {detail && (
          <div className={styles.detail}>
            <div className={styles.detailHead}>
              <div className={styles.detailTitle}>
                {detail.supplyName} × {detail.quantity}
              </div>
              <Tag theme={STATUS_THEME[detail.status]} variant="light">
                {STATUS_LABEL[detail.status]}
              </Tag>
            </div>

            <div className={styles.detailGroup}>
              <div className={styles.detailRow}>
                <span>申领单号</span>
                <strong>{detail.id}</strong>
              </div>
              <div className={styles.detailRow}>
                <span>用品分类</span>
                <strong>{detail.category}</strong>
              </div>
              <div className={styles.detailRow}>
                <span>申请人</span>
                <strong>
                  {detail.applicantName}
                  {detail.applicantDepartment ? ` · ${detail.applicantDepartment}` : ''}
                </strong>
              </div>
              <div className={styles.detailRow}>
                <span>申领事由</span>
                <strong className={styles.detailReason}>{detail.reason}</strong>
              </div>
              <div className={styles.detailRow}>
                <span>提交时间</span>
                <strong>{dayjs(detail.appliedAt).format('YYYY-MM-DD HH:mm:ss')}</strong>
              </div>
            </div>

            {detail.status !== 'pending' && (
              <div className={styles.detailGroup}>
                <div className={styles.detailGroupTitle}>处理信息</div>
                <div className={styles.detailRow}>
                  <span>处理人</span>
                  <strong>{detail.processedByName ?? '—'}</strong>
                </div>
                <div className={styles.detailRow}>
                  <span>处理时间</span>
                  <strong>
                    {detail.processedAt ? dayjs(detail.processedAt).format('YYYY-MM-DD HH:mm:ss') : '—'}
                  </strong>
                </div>
                <div className={styles.detailRow}>
                  <span>处理备注</span>
                  <strong className={styles.detailReason}>{detail.processNote || '—'}</strong>
                </div>
              </div>
            )}
          </div>
        )}
      </Dialog>
    </div>
  );
}
