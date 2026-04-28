import type { Requisition, Supply, User } from '@/types';

export const STORAGE_KEYS = {
  users: 'oss_users',
  supplies: 'oss_supplies',
  requisitions: 'oss_requisitions',
  currentUser: 'oss_current_user',
  themeMode: 'oss_theme_mode',
  initialized: 'oss_initialized_v1',
} as const;

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

export const storage = {
  read,
  write,
  remove: (key: string) => localStorage.removeItem(key),
};

export function getUsers(): User[] {
  return read<User[]>(STORAGE_KEYS.users, []);
}

export function setUsers(users: User[]): void {
  write(STORAGE_KEYS.users, users);
}

export function getSupplies(): Supply[] {
  return read<Supply[]>(STORAGE_KEYS.supplies, []);
}

export function setSupplies(supplies: Supply[]): void {
  write(STORAGE_KEYS.supplies, supplies);
}

export function getRequisitions(): Requisition[] {
  return read<Requisition[]>(STORAGE_KEYS.requisitions, []);
}

export function setRequisitions(requisitions: Requisition[]): void {
  write(STORAGE_KEYS.requisitions, requisitions);
}

export function generateId(prefix = ''): string {
  const random = Math.random().toString(36).slice(2, 8);
  const ts = Date.now().toString(36);
  return `${prefix}${ts}${random}`;
}

export function initDatabase(): void {
  const initialized = localStorage.getItem(STORAGE_KEYS.initialized);
  if (initialized === '1') return;

  const now = new Date().toISOString();

  const users: User[] = [
    {
      id: 'u_admin',
      username: 'admin',
      password: 'admin123',
      name: '系统管理员',
      role: 'admin',
      department: '行政部',
      createdAt: now,
    },
    {
      id: 'u_employee',
      username: 'employee',
      password: 'emp123',
      name: '张小明',
      role: 'employee',
      department: '研发部',
      createdAt: now,
    },
    {
      id: 'u_emp2',
      username: 'lily',
      password: 'lily123',
      name: '李雪',
      role: 'employee',
      department: '市场部',
      createdAt: now,
    },
  ];

  const supplies: Supply[] = [
    {
      id: 's_001',
      name: '中性签字笔',
      category: '文具',
      stock: 120,
      spec: '0.5mm 黑色',
      unit: '支',
      location: 'A区-1架-2层',
      lowStockThreshold: 30,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 's_002',
      name: 'A4 打印纸',
      category: '耗材',
      stock: 25,
      spec: '70g/500张',
      unit: '包',
      location: 'B区-2架-1层',
      lowStockThreshold: 20,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 's_003',
      name: '订书机',
      category: '文具',
      stock: 18,
      spec: '12号标准',
      unit: '台',
      location: 'A区-1架-3层',
      lowStockThreshold: 5,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 's_004',
      name: '无线鼠标',
      category: '设备',
      stock: 8,
      spec: '蓝牙5.0/双模',
      unit: '只',
      location: 'C区-3架-2层',
      lowStockThreshold: 10,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 's_005',
      name: '硒鼓',
      category: '耗材',
      stock: 6,
      spec: 'HP CF217A',
      unit: '只',
      location: 'B区-2架-3层',
      lowStockThreshold: 5,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 's_006',
      name: '便利贴',
      category: '文具',
      stock: 80,
      spec: '76x76mm 黄色',
      unit: '本',
      location: 'A区-1架-1层',
      lowStockThreshold: 20,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 's_007',
      name: '抽纸',
      category: '日用品',
      stock: 40,
      spec: '3层200抽',
      unit: '包',
      location: 'D区-1架-1层',
      lowStockThreshold: 30,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 's_008',
      name: '机械键盘',
      category: '设备',
      stock: 4,
      spec: '104键 红轴',
      unit: '把',
      location: 'C区-3架-1层',
      lowStockThreshold: 5,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 's_009',
      name: '回形针',
      category: '文具',
      stock: 200,
      spec: '28mm 100枚装',
      unit: '盒',
      location: 'A区-1架-2层',
      lowStockThreshold: 50,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 's_010',
      name: '一次性纸杯',
      category: '日用品',
      stock: 15,
      spec: '250ml/100只装',
      unit: '提',
      location: 'D区-1架-2层',
      lowStockThreshold: 20,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 's_011',
      name: '订书钉',
      category: '耗材',
      stock: 60,
      spec: '12号 1000枚装',
      unit: '盒',
      location: 'A区-1架-3层',
      lowStockThreshold: 20,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 's_012',
      name: '投影仪',
      category: '设备',
      stock: 2,
      spec: '4K 高亮',
      unit: '台',
      location: 'C区-3架-3层',
      lowStockThreshold: 1,
      createdAt: now,
      updatedAt: now,
    },
  ];

  const requisitions: Requisition[] = [
    {
      id: 'r_001',
      supplyId: 's_001',
      supplyName: '中性签字笔',
      category: '文具',
      applicantId: 'u_employee',
      applicantName: '张小明',
      applicantDepartment: '研发部',
      quantity: 5,
      reason: '日常办公使用',
      status: 'approved',
      appliedAt: new Date(Date.now() - 86400000 * 5).toISOString(),
      processedAt: new Date(Date.now() - 86400000 * 4).toISOString(),
      processedBy: 'u_admin',
      processedByName: '系统管理员',
      processNote: '同意发放',
    },
    {
      id: 'r_002',
      supplyId: 's_002',
      supplyName: 'A4 打印纸',
      category: '耗材',
      applicantId: 'u_emp2',
      applicantName: '李雪',
      applicantDepartment: '市场部',
      quantity: 3,
      reason: '部门季度报告打印',
      status: 'pending',
      appliedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    },
    {
      id: 'r_003',
      supplyId: 's_004',
      supplyName: '无线鼠标',
      category: '设备',
      applicantId: 'u_employee',
      applicantName: '张小明',
      applicantDepartment: '研发部',
      quantity: 1,
      reason: '原鼠标损坏，需更换',
      status: 'pending',
      appliedAt: new Date(Date.now() - 3600000 * 6).toISOString(),
    },
    {
      id: 'r_004',
      supplyId: 's_006',
      supplyName: '便利贴',
      category: '文具',
      applicantId: 'u_emp2',
      applicantName: '李雪',
      applicantDepartment: '市场部',
      quantity: 2,
      reason: '团建活动使用',
      status: 'rejected',
      appliedAt: new Date(Date.now() - 86400000 * 7).toISOString(),
      processedAt: new Date(Date.now() - 86400000 * 6).toISOString(),
      processedBy: 'u_admin',
      processedByName: '系统管理员',
      processNote: '上月已申领，库存紧张',
    },
  ];

  setUsers(users);
  setSupplies(supplies);
  setRequisitions(requisitions);
  localStorage.setItem(STORAGE_KEYS.initialized, '1');
}
