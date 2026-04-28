import type { PublicUser, Requisition, RequisitionStatus } from '@/types';
import { generateId, getRequisitions, setRequisitions } from './db';
import { supplyService } from './supplyService';

export interface RequisitionQuery {
  keyword?: string;
  status?: RequisitionStatus | 'all';
  applicantId?: string;
}

export interface CreateRequisitionPayload {
  supplyId: string;
  quantity: number;
  reason: string;
  applicant: PublicUser;
}

export interface ProcessResult {
  ok: boolean;
  message?: string;
  requisition?: Requisition;
}

export const requisitionService = {
  list(query: RequisitionQuery = {}): Requisition[] {
    const all = getRequisitions();
    const keyword = query.keyword?.trim().toLowerCase() ?? '';
    const status = query.status && query.status !== 'all' ? query.status : null;
    return all
      .filter((r) => {
        if (status && r.status !== status) return false;
        if (query.applicantId && r.applicantId !== query.applicantId) return false;
        if (!keyword) return true;
        return (
          r.supplyName.toLowerCase().includes(keyword) ||
          r.applicantName.toLowerCase().includes(keyword) ||
          (r.applicantDepartment ?? '').toLowerCase().includes(keyword) ||
          r.reason.toLowerCase().includes(keyword)
        );
      })
      .sort((a, b) => (a.appliedAt < b.appliedAt ? 1 : -1));
  },

  create(payload: CreateRequisitionPayload): ProcessResult {
    if (payload.quantity <= 0) return { ok: false, message: '申领数量必须大于 0' };
    const supply = supplyService.getById(payload.supplyId);
    if (!supply) return { ok: false, message: '用品不存在' };
    if (supply.stock < payload.quantity) {
      return { ok: false, message: `库存不足，当前仅剩 ${supply.stock} ${supply.unit}` };
    }
    const decreased = supplyService.decreaseStock(payload.supplyId, payload.quantity);
    if (!decreased) return { ok: false, message: '扣减库存失败' };

    const all = getRequisitions();
    const requisition: Requisition = {
      id: generateId('r_'),
      supplyId: supply.id,
      supplyName: supply.name,
      category: supply.category,
      applicantId: payload.applicant.id,
      applicantName: payload.applicant.name,
      applicantDepartment: payload.applicant.department,
      quantity: payload.quantity,
      reason: payload.reason.trim(),
      status: 'pending',
      appliedAt: new Date().toISOString(),
    };
    setRequisitions([requisition, ...all]);
    return { ok: true, requisition };
  },

  approve(id: string, processor: PublicUser, note?: string): ProcessResult {
    const all = getRequisitions();
    const idx = all.findIndex((r) => r.id === id);
    if (idx < 0) return { ok: false, message: '申领单不存在' };
    if (all[idx].status !== 'pending') return { ok: false, message: '该申领单已被处理' };
    const updated: Requisition = {
      ...all[idx],
      status: 'approved',
      processedAt: new Date().toISOString(),
      processedBy: processor.id,
      processedByName: processor.name,
      processNote: note?.trim() || '同意发放',
    };
    all[idx] = updated;
    setRequisitions(all);
    return { ok: true, requisition: updated };
  },

  reject(id: string, processor: PublicUser, note?: string): ProcessResult {
    const all = getRequisitions();
    const idx = all.findIndex((r) => r.id === id);
    if (idx < 0) return { ok: false, message: '申领单不存在' };
    if (all[idx].status !== 'pending') return { ok: false, message: '该申领单已被处理' };
    const target = all[idx];
    const restored = supplyService.increaseStock(target.supplyId, target.quantity);
    if (!restored) return { ok: false, message: '回滚库存失败' };

    const updated: Requisition = {
      ...target,
      status: 'rejected',
      processedAt: new Date().toISOString(),
      processedBy: processor.id,
      processedByName: processor.name,
      processNote: note?.trim() || '不予通过',
    };
    all[idx] = updated;
    setRequisitions(all);
    return { ok: true, requisition: updated };
  },
};
