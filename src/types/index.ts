export type UserRole = 'admin' | 'employee';

export interface User {
  id: string;
  username: string;
  password: string;
  name: string;
  role: UserRole;
  department?: string;
  createdAt: string;
}

export type SupplyCategory = '文具' | '耗材' | '设备' | '日用品' | '其他';

export interface Supply {
  id: string;
  name: string;
  category: SupplyCategory;
  stock: number;
  spec: string;
  unit: string;
  location: string;
  lowStockThreshold: number;
  createdAt: string;
  updatedAt: string;
}

export type RequisitionStatus = 'pending' | 'approved' | 'rejected';

export interface Requisition {
  id: string;
  supplyId: string;
  supplyName: string;
  category: SupplyCategory;
  applicantId: string;
  applicantName: string;
  applicantDepartment?: string;
  quantity: number;
  reason: string;
  status: RequisitionStatus;
  appliedAt: string;
  processedAt?: string;
  processedBy?: string;
  processedByName?: string;
  processNote?: string;
}

export interface PublicUser {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  department?: string;
}
