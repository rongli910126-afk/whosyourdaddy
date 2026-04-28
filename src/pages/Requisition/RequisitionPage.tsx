import { useEffect, useMemo, useState } from 'react';
import {
  Button,
  Dialog,
  Empty,
  Form,
  Input,
  InputNumber,
  MessagePlugin,
  Select,
  Space,
  Tag,
  Textarea,
} from 'tdesign-react';
import type { FormProps, SubmitContext } from 'tdesign-react';
import { CartIcon, RefreshIcon, SearchIcon } from 'tdesign-icons-react';
import PageCard from '@/components/PageCard/PageCard';
import { useAuth } from '@/contexts/AuthContext';
import { supplyService } from '@/services/supplyService';
import { requisitionService } from '@/services/requisitionService';
import type { Supply, SupplyCategory } from '@/types';
import styles from './RequisitionPage.module.css';

const { FormItem } = Form;

const CATEGORY_OPTIONS: { label: string; value: SupplyCategory | 'all' }[] = [
  { label: '全部分类', value: 'all' },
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

interface RequisitionFormValues {
  quantity?: number;
  reason?: string;
}

export default function RequisitionPage() {
  const { user } = useAuth();
  const [supplies, setSupplies] = useState<Supply[]>([]);
  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState<SupplyCategory | 'all'>('all');
  const [target, setTarget] = useState<Supply | null>(null);

  const reload = () => setSupplies(supplyService.list());
  useEffect(() => reload(), []);

  const filtered = useMemo(
    () => supplyService.list({ keyword, category }),
    [supplies, keyword, category],
  );

  const handleReset = () => {
    setKeyword('');
    setCategory('all');
  };

  const onSubmitRequisition: FormProps['onSubmit'] = (ctx: SubmitContext) => {
    if (ctx.validateResult !== true) return;
    if (!user || !target) return;
    const values = ctx.fields as RequisitionFormValues;
    const quantity = Math.max(1, Math.floor(values.quantity ?? 1));
    const reason = (values.reason ?? '').trim();
    if (!reason) {
      MessagePlugin.error('请填写申领事由');
      return;
    }
    const result = requisitionService.create({
      applicant: user,
      supplyId: target.id,
      quantity,
      reason,
    });
    if (!result.ok) {
      MessagePlugin.error(result.message ?? '申领失败');
      return;
    }
    MessagePlugin.success('申领提交成功，等待管理员审批');
    setTarget(null);
    reload();
  };

  return (
    <div className={styles.page}>
      <PageCard
        title="筛选条件"
        description="选择需要申领的办公用品"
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
            placeholder="搜索用品名称、规格"
            prefixIcon={<SearchIcon />}
            clearable
            className={styles.search}
          />
          <Select
            value={category}
            onChange={(v) => setCategory(v as SupplyCategory | 'all')}
            options={CATEGORY_OPTIONS}
            className={styles.categorySelect}
          />
        </div>
      </PageCard>

      <PageCard title="可申领用品" description={`共 ${filtered.length} 种用品可供申领`}>
        {filtered.length === 0 ? (
          <Empty description="未找到匹配的用品" className={styles.empty} />
        ) : (
          <div className={styles.grid}>
            {filtered.map((s) => {
              const low = s.stock <= s.lowStockThreshold;
              const out = s.stock <= 0;
              return (
                <div key={s.id} className={styles.card}>
                  <div className={styles.cardHead}>
                    <div className={styles.cardName}>{s.name}</div>
                    <Tag theme={CATEGORY_THEME[s.category]} variant="light-outline" size="small">
                      {s.category}
                    </Tag>
                  </div>
                  <div className={styles.cardSpec}>{s.spec}</div>
                  <div className={styles.cardMeta}>
                    <span>存放：{s.location}</span>
                  </div>
                  <div className={styles.cardFoot}>
                    <div className={styles.stockBlock}>
                      <span className={styles.stockLabel}>剩余库存</span>
                      <span
                        className={
                          out ? styles.stockOut : low ? styles.stockLow : styles.stockOk
                        }
                      >
                        {s.stock} <em>{s.unit}</em>
                      </span>
                    </div>
                    <Button
                      theme="primary"
                      size="small"
                      icon={<CartIcon />}
                      disabled={out}
                      onClick={() => setTarget(s)}
                    >
                      {out ? '已无库存' : '申领'}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </PageCard>

      <Dialog
        header={target ? `申领：${target.name}` : '申领用品'}
        visible={!!target}
        onClose={() => setTarget(null)}
        footer={false}
        width={520}
        destroyOnClose
        placement="center"
      >
        {target && (
          <Form
            key={target.id}
            initialData={{ quantity: 1, reason: '' }}
            onSubmit={onSubmitRequisition}
            labelAlign="top"
            className={styles.dialogForm}
          >
            <div className={styles.targetInfo}>
              <div className={styles.targetRow}>
                <span>规格</span>
                <strong>{target.spec}</strong>
              </div>
              <div className={styles.targetRow}>
                <span>分类</span>
                <strong>{target.category}</strong>
              </div>
              <div className={styles.targetRow}>
                <span>存放位置</span>
                <strong>{target.location}</strong>
              </div>
              <div className={styles.targetRow}>
                <span>剩余库存</span>
                <strong className={styles.targetStock}>
                  {target.stock} {target.unit}
                </strong>
              </div>
            </div>

            <FormItem
              label={`申领数量（单位：${target.unit}）`}
              name="quantity"
              rules={[
                { required: true, message: '请填写申领数量' },
                {
                  validator: (val) => {
                    const v = Number(val);
                    if (!Number.isFinite(v) || v <= 0) {
                      return { result: false, message: '申领数量必须大于 0', type: 'error' };
                    }
                    if (v > target.stock) {
                      return {
                        result: false,
                        message: `不可超过剩余库存 ${target.stock}`,
                        type: 'error',
                      };
                    }
                    return { result: true, message: '', type: 'success' };
                  },
                },
              ]}
            >
              <InputNumber min={1} max={target.stock} theme="column" style={{ width: '100%' }} />
            </FormItem>

            <FormItem
              label="申领事由"
              name="reason"
              rules={[
                { required: true, message: '请填写申领事由' },
                { min: 2, message: '事由不少于 2 个字' },
              ]}
            >
              <Textarea
                placeholder="例如：日常办公使用 / 项目立项需要"
                autosize={{ minRows: 3, maxRows: 6 }}
              />
            </FormItem>

            <div className={styles.dialogFooter}>
              <Space>
                <Button theme="default" onClick={() => setTarget(null)}>
                  取消
                </Button>
                <Button theme="primary" type="submit">
                  提交申领
                </Button>
              </Space>
            </div>
          </Form>
        )}
      </Dialog>
    </div>
  );
}
