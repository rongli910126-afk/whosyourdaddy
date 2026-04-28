import { useEffect, useMemo, useState } from 'react';
import {
  Button,
  Dialog,
  Form,
  Input,
  InputNumber,
  MessagePlugin,
  PrimaryTable,
  Popconfirm,
  Select,
  Space,
  Tag,
} from 'tdesign-react';
import type { FormProps, PrimaryTableCol, SubmitContext } from 'tdesign-react';
import { AddIcon, Edit1Icon, RefreshIcon, SearchIcon } from 'tdesign-icons-react';
import dayjs from 'dayjs';
import PageCard from '@/components/PageCard/PageCard';
import { supplyService } from '@/services/supplyService';
import type { Supply, SupplyCategory } from '@/types';
import styles from './SupplyManagementPage.module.css';

const { FormItem } = Form;

const CATEGORY_OPTIONS: { label: string; value: SupplyCategory }[] = [
  { label: '文具', value: '文具' },
  { label: '耗材', value: '耗材' },
  { label: '设备', value: '设备' },
  { label: '日用品', value: '日用品' },
  { label: '其他', value: '其他' },
];

const CATEGORY_THEME: Record<SupplyCategory, 'primary' | 'success' | 'warning' | 'default' | 'danger'> = {
  文具: 'primary',
  耗材: 'success',
  设备: 'warning',
  日用品: 'default',
  其他: 'default',
};

interface FormValues {
  name?: string;
  category?: SupplyCategory;
  spec?: string;
  unit?: string;
  location?: string;
  stock?: number;
  lowStockThreshold?: number;
}

const DEFAULT_FORM: FormValues = {
  name: '',
  category: '文具',
  spec: '',
  unit: '个',
  location: '',
  stock: 0,
  lowStockThreshold: 10,
};

export default function SupplyManagementPage() {
  const [data, setData] = useState<Supply[]>([]);
  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState<SupplyCategory | 'all'>('all');
  const [pagination, setPagination] = useState({ current: 1, pageSize: 8 });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Supply | null>(null);
  const [initialData, setInitialData] = useState<FormValues>(DEFAULT_FORM);

  const reload = () => setData(supplyService.list());
  useEffect(() => reload(), []);

  const filtered = useMemo(() => {
    return supplyService.list({
      keyword,
      category,
    });
  }, [data, keyword, category]);

  const total = filtered.length;
  const pageData = useMemo(() => {
    const start = (pagination.current - 1) * pagination.pageSize;
    return filtered.slice(start, start + pagination.pageSize);
  }, [filtered, pagination]);

  useEffect(() => {
    setPagination((p) => ({ ...p, current: 1 }));
  }, [keyword, category]);

  const handleOpenCreate = () => {
    setEditing(null);
    setInitialData(DEFAULT_FORM);
    setDialogOpen(true);
  };

  const handleOpenEdit = (row: Supply) => {
    setEditing(row);
    setInitialData({
      name: row.name,
      category: row.category,
      spec: row.spec,
      unit: row.unit,
      location: row.location,
      stock: row.stock,
      lowStockThreshold: row.lowStockThreshold,
    });
    setDialogOpen(true);
  };

  const handleDelete = (row: Supply) => {
    const ok = supplyService.remove(row.id);
    if (ok) {
      MessagePlugin.success('删除成功');
      reload();
    } else {
      MessagePlugin.error('删除失败');
    }
  };

  const handleReset = () => {
    setKeyword('');
    setCategory('all');
  };

  const onSubmit: FormProps['onSubmit'] = (ctx: SubmitContext) => {
    if (ctx.validateResult !== true) return;
    const values = ctx.fields as FormValues;
    const payload = {
      name: (values.name ?? '').trim(),
      category: (values.category ?? '其他') as SupplyCategory,
      spec: (values.spec ?? '').trim(),
      unit: (values.unit ?? '').trim() || '个',
      location: (values.location ?? '').trim(),
      stock: Math.max(0, Math.floor(values.stock ?? 0)),
      lowStockThreshold: Math.max(0, Math.floor(values.lowStockThreshold ?? 0)),
    };
    if (!payload.name) {
      MessagePlugin.error('请输入用品名称');
      return;
    }
    if (editing) {
      supplyService.update(editing.id, payload);
      MessagePlugin.success('修改成功');
    } else {
      supplyService.create(payload);
      MessagePlugin.success('新增成功');
    }
    setDialogOpen(false);
    reload();
  };

  const columns: PrimaryTableCol<Supply>[] = [
    {
      colKey: 'name',
      title: '用品名称',
      width: 180,
      ellipsis: true,
      cell: ({ row }) => <span className={styles.cellName}>{row.name}</span>,
    },
    {
      colKey: 'category',
      title: '分类',
      width: 100,
      cell: ({ row }) => (
        <Tag theme={CATEGORY_THEME[row.category]} variant="light-outline" size="small">
          {row.category}
        </Tag>
      ),
    },
    { colKey: 'spec', title: '规格', minWidth: 160, ellipsis: true },
    { colKey: 'unit', title: '单位', width: 80 },
    {
      colKey: 'stock',
      title: '当前库存',
      width: 130,
      cell: ({ row }) => {
        const low = row.stock <= row.lowStockThreshold;
        return (
          <span className={low ? styles.stockLow : styles.stock}>
            {row.stock} {row.unit}
            {low && (
              <Tag size="small" theme="danger" variant="light" className={styles.lowTag}>
                偏低
              </Tag>
            )}
          </span>
        );
      },
    },
    {
      colKey: 'lowStockThreshold',
      title: '预警阈值',
      width: 100,
      cell: ({ row }) => (
        <span className={styles.threshold}>
          {row.lowStockThreshold} {row.unit}
        </span>
      ),
    },
    { colKey: 'location', title: '存放位置', width: 160, ellipsis: true },
    {
      colKey: 'updatedAt',
      title: '更新时间',
      width: 160,
      cell: ({ row }) => (
        <span className={styles.muted}>{dayjs(row.updatedAt).format('YYYY-MM-DD HH:mm')}</span>
      ),
    },
    {
      colKey: 'actions',
      title: '操作',
      width: 160,
      fixed: 'right',
      cell: ({ row }) => (
        <Space size="small">
          <Button
            theme="primary"
            variant="text"
            size="small"
            icon={<Edit1Icon />}
            onClick={() => handleOpenEdit(row)}
          >
            编辑
          </Button>
          <Popconfirm
            content={`确认删除用品「${row.name}」？此操作不可恢复。`}
            theme="warning"
            onConfirm={() => handleDelete(row)}
          >
            <Button theme="danger" variant="text" size="small">
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className={styles.page}>
      <PageCard
        title="筛选条件"
        description="按关键字、分类快速定位用品"
        extra={
          <Space size="small">
            <Button theme="default" icon={<RefreshIcon />} onClick={handleReset}>
              重置
            </Button>
            <Button theme="primary" icon={<AddIcon />} onClick={handleOpenCreate}>
              新增用品
            </Button>
          </Space>
        }
      >
        <div className={styles.filter}>
          <Input
            value={keyword}
            onChange={(v) => setKeyword(String(v))}
            placeholder="搜索用品名称、规格或存放位置"
            prefixIcon={<SearchIcon />}
            clearable
            className={styles.search}
          />
          <Select
            value={category}
            onChange={(v) => setCategory(v as SupplyCategory | 'all')}
            options={[
              { label: '全部分类', value: 'all' },
              ...CATEGORY_OPTIONS,
            ]}
            className={styles.categorySelect}
          />
        </div>
      </PageCard>

      <PageCard
        title="用品列表"
        description={`共 ${total} 条记录`}
        bodyClassName={styles.tableBody}
      >
        <PrimaryTable
          rowKey="id"
          data={pageData}
          columns={columns}
          stripe
          hover
          bordered={false}
          size="medium"
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total,
            showJumper: true,
            pageSizeOptions: [8, 12, 20, 50],
            onChange: (info) =>
              setPagination({ current: info.current, pageSize: info.pageSize }),
          }}
          empty="暂无用品数据，点击右上角新增"
        />
      </PageCard>

      <Dialog
        header={editing ? '编辑用品' : '新增用品'}
        visible={dialogOpen}
        onClose={() => setDialogOpen(false)}
        footer={false}
        width={560}
        destroyOnClose
        placement="center"
      >
        <Form
          key={editing?.id ?? 'new'}
          initialData={initialData}
          onSubmit={onSubmit}
          labelAlign="top"
          resetType="initial"
          className={styles.dialogForm}
        >
          <div className={styles.formGrid}>
            <FormItem
              label="用品名称"
              name="name"
              rules={[{ required: true, message: '请输入用品名称' }]}
            >
              <Input placeholder="如：A4 打印纸" clearable />
            </FormItem>
            <FormItem
              label="分类"
              name="category"
              rules={[{ required: true, message: '请选择分类' }]}
            >
              <Select options={CATEGORY_OPTIONS} placeholder="请选择" />
            </FormItem>
            <FormItem
              label="规格"
              name="spec"
              rules={[{ required: true, message: '请输入规格' }]}
            >
              <Input placeholder="如：70g/500张" clearable />
            </FormItem>
            <FormItem
              label="计量单位"
              name="unit"
              rules={[{ required: true, message: '请输入单位' }]}
            >
              <Input placeholder="如：包" clearable />
            </FormItem>
            <FormItem
              label="当前库存"
              name="stock"
              rules={[{ required: true, message: '请输入库存数量' }]}
            >
              <InputNumber min={0} theme="column" style={{ width: '100%' }} />
            </FormItem>
            <FormItem
              label="低库存阈值"
              name="lowStockThreshold"
              rules={[{ required: true, message: '请输入阈值' }]}
            >
              <InputNumber min={0} theme="column" style={{ width: '100%' }} />
            </FormItem>
            <FormItem
              label="存放位置"
              name="location"
              className={styles.formItemFull}
              rules={[{ required: true, message: '请输入存放位置' }]}
            >
              <Input placeholder="如：A区-1架-2层" clearable />
            </FormItem>
          </div>

          <div className={styles.dialogFooter}>
            <Button theme="default" onClick={() => setDialogOpen(false)}>
              取消
            </Button>
            <Button theme="primary" type="submit">
              {editing ? '保存修改' : '确认新增'}
            </Button>
          </div>
        </Form>
      </Dialog>
    </div>
  );
}
