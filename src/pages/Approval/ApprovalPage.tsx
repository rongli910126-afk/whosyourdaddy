import { useEffect, useMemo, useState } from 'react';
import {
  Button,
  Dialog,
  Form,
  Input,
  MessagePlugin,
  PrimaryTable,
  Space,
  Tag,
  Textarea,
} from 'tdesign-react';
import type { FormProps, PrimaryTableCol, SubmitContext } from 'tdesign-react';
import { CheckCircleIcon, CloseCircleIcon, RefreshIcon, SearchIcon } from 'tdesign-icons-react';
import dayjs from 'dayjs';
import PageCard from '@/components/PageCard/PageCard';
import { useAuth } from '@/contexts/AuthContext';
import { requisitionService } from '@/services/requisitionService';
import type { Requisition } from '@/types';
import styles from './ApprovalPage.module.css';

const { FormItem } = Form;

interface ProcessFormValues {
  note?: string;
}

interface ProcessTarget {
  requisition: Requisition;
  action: 'approve' | 'reject';
}

export default function ApprovalPage() {
  const { user } = useAuth();
  const [list, setList] = useState<Requisition[]>([]);
  const [keyword, setKeyword] = useState('');
  const [pagination, setPagination] = useState({ current: 1, pageSize: 8 });
  const [target, setTarget] = useState<ProcessTarget | null>(null);

  const reload = () => setList(requisitionService.list({ status: 'pending' }));
  useEffect(() => reload(), []);

  const filtered = useMemo(
    () => requisitionService.list({ status: 'pending', keyword }),
    [list, keyword],
  );

  const total = filtered.length;
  const pageData = useMemo(() => {
    const start = (pagination.current - 1) * pagination.pageSize;
    return filtered.slice(start, start + pagination.pageSize);
  }, [filtered, pagination]);

  useEffect(() => {
    setPagination((p) => ({ ...p, current: 1 }));
  }, [keyword]);

  const handleSubmit: FormProps['onSubmit'] = (ctx: SubmitContext) => {
    if (ctx.validateResult !== true) return;
    if (!target || !user) return;
    const values = ctx.fields as ProcessFormValues;
    const note = values.note?.trim();
    const result =
      target.action === 'approve'
        ? requisitionService.approve(target.requisition.id, user, note)
        : requisitionService.reject(target.requisition.id, user, note);
    if (!result.ok) {
      MessagePlugin.error(result.message ?? '操作失败');
      return;
    }
    MessagePlugin.success(target.action === 'approve' ? '已通过申领' : '已拒绝申领');
    setTarget(null);
    reload();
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
      width: 90,
      cell: ({ row }) => <strong className={styles.cellQty}>{row.quantity}</strong>,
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
      colKey: 'reason',
      title: '事由',
      minWidth: 200,
      ellipsis: true,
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
      colKey: 'actions',
      title: '操作',
      width: 200,
      fixed: 'right',
      cell: ({ row }) => (
        <Space size="small">
          <Button
            theme="success"
            variant="text"
            size="small"
            icon={<CheckCircleIcon />}
            onClick={() => setTarget({ requisition: row, action: 'approve' })}
          >
            通过
          </Button>
          <Button
            theme="danger"
            variant="text"
            size="small"
            icon={<CloseCircleIcon />}
            onClick={() => setTarget({ requisition: row, action: 'reject' })}
          >
            拒绝
          </Button>
        </Space>
      ),
    },
  ];

  const dialogTitle =
    target?.action === 'approve' ? '通过申领' : target?.action === 'reject' ? '拒绝申领' : '处理申领';

  return (
    <div className={styles.page}>
      <PageCard
        title="搜索条件"
        description="按用品、申请人、部门或事由搜索待审批申领"
        extra={
          <Button theme="default" icon={<RefreshIcon />} onClick={() => setKeyword('')}>
            重置
          </Button>
        }
      >
        <Input
          value={keyword}
          onChange={(v) => setKeyword(String(v))}
          placeholder="输入用品名称、申请人姓名、部门或事由关键字"
          prefixIcon={<SearchIcon />}
          clearable
          className={styles.search}
        />
      </PageCard>

      <PageCard title="待审批申领" description={`共 ${total} 条待处理申领单`}>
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
            pageSizeOptions: [8, 12, 20, 50],
            onChange: (info) =>
              setPagination({ current: info.current, pageSize: info.pageSize }),
          }}
          empty="暂无待审批申领"
        />
      </PageCard>

      <Dialog
        header={dialogTitle}
        visible={!!target}
        onClose={() => setTarget(null)}
        footer={false}
        width={520}
        destroyOnClose
        placement="center"
      >
        {target && (
          <Form
            key={`${target.requisition.id}_${target.action}`}
            initialData={{ note: '' }}
            onSubmit={handleSubmit}
            labelAlign="top"
            className={styles.dialogForm}
          >
            <div className={styles.summary}>
              <div className={styles.summaryRow}>
                <span>申领用品</span>
                <strong>
                  {target.requisition.supplyName} × {target.requisition.quantity}
                </strong>
              </div>
              <div className={styles.summaryRow}>
                <span>申请人</span>
                <strong>
                  {target.requisition.applicantName}
                  {target.requisition.applicantDepartment
                    ? ` · ${target.requisition.applicantDepartment}`
                    : ''}
                </strong>
              </div>
              <div className={styles.summaryRow}>
                <span>申领事由</span>
                <strong className={styles.summaryReason}>{target.requisition.reason}</strong>
              </div>
            </div>

            {target.action === 'reject' && (
              <div className={styles.warningHint}>
                拒绝后，对应库存会自动回滚到该用品中。
              </div>
            )}

            <FormItem label={target.action === 'approve' ? '审批备注（可选）' : '拒绝原因（建议填写）'} name="note">
              <Textarea
                placeholder={
                  target.action === 'approve'
                    ? '可补充发放说明，例如：已通知到岗领取'
                    : '请说明拒绝原因，便于员工知晓'
                }
                autosize={{ minRows: 3, maxRows: 6 }}
              />
            </FormItem>

            <div className={styles.dialogFooter}>
              <Space>
                <Button theme="default" onClick={() => setTarget(null)}>
                  取消
                </Button>
                <Button
                  theme={target.action === 'approve' ? 'success' : 'danger'}
                  type="submit"
                >
                  {target.action === 'approve' ? '确认通过' : '确认拒绝'}
                </Button>
              </Space>
            </div>
          </Form>
        )}
      </Dialog>
    </div>
  );
}
