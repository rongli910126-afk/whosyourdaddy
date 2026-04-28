import type { Supply, SupplyCategory } from '@/types';
import { generateId, getSupplies, setSupplies } from './db';

export interface SupplyQuery {
  keyword?: string;
  category?: SupplyCategory | 'all';
}

export const supplyService = {
  list(query: SupplyQuery = {}): Supply[] {
    const all = getSupplies();
    const keyword = query.keyword?.trim().toLowerCase() ?? '';
    const category = query.category && query.category !== 'all' ? query.category : null;
    return all
      .filter((s) => {
        if (category && s.category !== category) return false;
        if (!keyword) return true;
        return (
          s.name.toLowerCase().includes(keyword) ||
          s.spec.toLowerCase().includes(keyword) ||
          s.location.toLowerCase().includes(keyword)
        );
      })
      .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
  },

  getById(id: string): Supply | undefined {
    return getSupplies().find((s) => s.id === id);
  },

  create(payload: Omit<Supply, 'id' | 'createdAt' | 'updatedAt'>): Supply {
    const all = getSupplies();
    const now = new Date().toISOString();
    const supply: Supply = {
      ...payload,
      id: generateId('s_'),
      createdAt: now,
      updatedAt: now,
    };
    setSupplies([supply, ...all]);
    return supply;
  },

  update(id: string, patch: Partial<Omit<Supply, 'id' | 'createdAt'>>): Supply | undefined {
    const all = getSupplies();
    const idx = all.findIndex((s) => s.id === id);
    if (idx < 0) return undefined;
    const updated: Supply = {
      ...all[idx],
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    all[idx] = updated;
    setSupplies(all);
    return updated;
  },

  remove(id: string): boolean {
    const all = getSupplies();
    const next = all.filter((s) => s.id !== id);
    if (next.length === all.length) return false;
    setSupplies(next);
    return true;
  },

  decreaseStock(id: string, qty: number): Supply | undefined {
    const all = getSupplies();
    const idx = all.findIndex((s) => s.id === id);
    if (idx < 0) return undefined;
    if (all[idx].stock < qty) return undefined;
    all[idx] = {
      ...all[idx],
      stock: all[idx].stock - qty,
      updatedAt: new Date().toISOString(),
    };
    setSupplies(all);
    return all[idx];
  },

  increaseStock(id: string, qty: number): Supply | undefined {
    const all = getSupplies();
    const idx = all.findIndex((s) => s.id === id);
    if (idx < 0) return undefined;
    all[idx] = {
      ...all[idx],
      stock: all[idx].stock + qty,
      updatedAt: new Date().toISOString(),
    };
    setSupplies(all);
    return all[idx];
  },
};
