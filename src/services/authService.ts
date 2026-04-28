import type { PublicUser, User, UserRole } from '@/types';
import { STORAGE_KEYS, generateId, getUsers, setUsers, storage } from './db';

function toPublic(user: User): PublicUser {
  return {
    id: user.id,
    username: user.username,
    name: user.name,
    role: user.role,
    department: user.department,
  };
}

export interface LoginResult {
  ok: boolean;
  message?: string;
  user?: PublicUser;
}

export interface RegisterPayload {
  username: string;
  password: string;
  name: string;
  role: UserRole;
  department?: string;
}

export const authService = {
  login(username: string, password: string): LoginResult {
    const users = getUsers();
    const user = users.find((u) => u.username === username.trim());
    if (!user) return { ok: false, message: '用户不存在' };
    if (user.password !== password) return { ok: false, message: '密码错误' };
    const pub = toPublic(user);
    storage.write(STORAGE_KEYS.currentUser, pub);
    return { ok: true, user: pub };
  },

  register(payload: RegisterPayload): LoginResult {
    const users = getUsers();
    if (users.some((u) => u.username === payload.username.trim())) {
      return { ok: false, message: '用户名已存在' };
    }
    const newUser: User = {
      id: generateId('u_'),
      username: payload.username.trim(),
      password: payload.password,
      name: payload.name.trim(),
      role: payload.role,
      department: payload.department?.trim() || undefined,
      createdAt: new Date().toISOString(),
    };
    setUsers([...users, newUser]);
    const pub = toPublic(newUser);
    storage.write(STORAGE_KEYS.currentUser, pub);
    return { ok: true, user: pub };
  },

  logout(): void {
    storage.remove(STORAGE_KEYS.currentUser);
  },

  getCurrentUser(): PublicUser | null {
    return storage.read<PublicUser | null>(STORAGE_KEYS.currentUser, null);
  },
};
