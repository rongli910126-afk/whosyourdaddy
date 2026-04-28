# 办公用品管理系统 · Office Supplies Management System

一个面向小型企业的办公用品管理后台，覆盖 **库存维护 → 员工申领 → 管理员审批 → 历史追溯** 的完整闭环。前端使用 Vite + React + TypeScript，UI 严格基于 **TDesign React** 组件库，并使用 Recharts 实现仪表盘可视化。所有数据通过 **localStorage** 在前端模拟，开箱即用、零后端依赖。

---

## 技术栈

| 类别       | 选型                                                                             |
| ---------- | -------------------------------------------------------------------------------- |
| 构建工具   | Vite 5                                                                           |
| 框架       | React 18 + TypeScript 5                                                          |
| UI 组件库  | tdesign-react / tdesign-icons-react（含 ConfigProvider 暗黑模式）                |
| 路由       | React Router v6                                                                  |
| 图表       | Recharts                                                                         |
| 时间       | Day.js                                                                           |
| 样式方案   | CSS Modules（仅消费 TDesign 暴露的 CSS 变量，不做任何变量覆盖）                  |
| 数据存储   | 前端 localStorage 模拟数据库（首次启动自动初始化默认账号、用品、申领单）         |

---

## 快速开始

```bash
npm install
npm run dev
```

默认开发服务器地址：[http://localhost:5173/](http://localhost:5173/)

### 内置测试账号

| 角色   | 用户名     | 密码      | 说明                       |
| ------ | ---------- | --------- | -------------------------- |
| 管理员 | `admin`    | `admin123`| 拥有全部管理与审批权限     |
| 员工   | `employee` | `emp123`  | 申领与查看自身申领记录     |
| 员工   | `lily`     | `lily123` | 同上                       |

> 也可通过登录页的“注册新账号”tab 自行注册新员工/管理员账号。

### 常用脚本

```bash
npm run dev       # 启动开发服务器
npm run build     # 类型检查 + 生产构建
npm run preview   # 预览生产构建产物
npm run lint      # 仅做 TypeScript 类型检查
```

---

## 功能清单

### 1. 登录与注册
- 单一登录入口，登录后按角色自动跳转：管理员 → `/admin/dashboard`，员工 → `/employee/dashboard`
- 同一页面包含「账号登录」与「注册新账号」两个 Tab
- 路由守卫：未登录访问受保护路由自动跳回 `/login`；角色不匹配自动跳到对应首页

### 2. 数据仪表盘（管理员 / 员工 通用）
- 4 个核心 KPI 卡片：用品种类、库存总量、低库存预警、待审批 / 本月通过
- Recharts 饼图：分类占比
- Recharts 柱状图：库存 Top 6
- 低库存预警清单（按阈值高亮）

### 3. 用品信息管理（管理员）
- 增 / 删 / 改 / 查办公用品基础信息
- 按 关键字（名称 / 规格 / 位置）+ 分类 搜索；客户端分页
- 新增 / 编辑 在统一弹窗内完成；删除使用 Popconfirm 二次确认
- 库存低于阈值时表格中标红并展示 “偏低” 标签

### 4. 用品申领（员工）
- 卡片化浏览所有可申领用品
- 关键字 / 分类筛选
- 申领弹窗中展示用品详情（规格 / 位置 / 剩余库存）+ 数量校验（不可超过剩余库存）
- 提交申领后自动扣减对应用品库存

### 5. 申领审批（管理员）
- 仅展示 `status = pending` 的待审批申领
- 表格内一键发起 “通过 / 拒绝”，处理弹窗中可填写备注 / 拒绝原因
- 拒绝时自动 **回滚** 库存到对应用品

### 6. 历史申领记录（管理员）
- 独立路由 `/admin/history`，可查看 **所有状态** 的申领单
- 状态、关键字双维度筛选
- 行内 “查看详情” 弹窗展示完整申领与处理信息（含处理人、处理时间、备注）

### 7. 我的申领（员工）
- 员工查看自己提交的全部申领，包含 4 个统计卡片与表格

### 8. 暗黑模式
- 严格基于 TDesign `ConfigProvider` + `theme-mode="dark"` 属性方案
- Header 右上角一键切换，状态持久化到 `localStorage`
- 登录页右上角同样提供切换按钮

---

## 项目结构

```text
src/
├── App.tsx                       # ConfigProvider + Routes
├── main.tsx                      # 入口（注入 Provider、初始化数据）
├── routes/
│   ├── index.tsx                 # 路由表（admin / employee 两条受保护分支）
│   └── ProtectedRoute.tsx        # 路由守卫
├── contexts/
│   ├── AuthContext.tsx           # 用户态
│   └── ThemeContext.tsx          # 暗黑模式（操作 html[theme-mode]）
├── services/
│   ├── db.ts                     # localStorage 读写 + 首次种子数据
│   ├── authService.ts
│   ├── supplyService.ts
│   └── requisitionService.ts
├── types/
│   └── index.ts                  # 全部领域类型
├── components/
│   ├── Layout/                   # MainLayout / AppHeader / AppSider
│   ├── PageCard/                 # 通用卡片容器
│   └── StatCard/                 # KPI 统计卡片
├── pages/
│   ├── Login/
│   ├── Dashboard/
│   ├── SupplyManagement/         # 管理员：用品 CRUD
│   ├── Requisition/              # 员工：浏览 + 申领
│   ├── Approval/                 # 管理员：待审批
│   ├── History/                  # 管理员：历史记录
│   ├── MyRequisitions/           # 员工：我的申领
│   └── NotFound/
└── styles/
    └── global.css                # 仅做 reset + 滚动条美化
```

---

## 数据存储说明

所有业务数据通过 `localStorage` 持久化，首次访问会写入默认账号、12 件办公用品和 4 条申领单。如需清空数据回到初始状态，可在浏览器控制台执行：

```js
Object.keys(localStorage)
  .filter((k) => k.startsWith('oss_'))
  .forEach((k) => localStorage.removeItem(k));
location.reload();
```

| Storage Key       | 说明                       |
| ----------------- | -------------------------- |
| `oss_users`       | 用户账号列表               |
| `oss_supplies`    | 办公用品库                 |
| `oss_requisitions`| 申领单                     |
| `oss_current_user`| 当前登录态                 |
| `oss_theme_mode`  | 主题模式（`light`/`dark`） |
| `oss_initialized_v1` | 是否已写入种子数据       |

---

## 设计原则

1. **CSS Modules 优先**：组件级样式全部使用 `*.module.css`；仅消费 TDesign 暴露的 CSS 变量（如 `--td-bg-color-page`、`--td-text-color-primary`），**不覆盖任何 TDesign CSS 变量**，最大化兼容主题升级。
2. **暗黑模式严格按 TDesign 方案**：通过 `ConfigProvider` + 在 `<html>` 上设置 `theme-mode="dark"` 触发，避免自定义反色逻辑。
3. **库存原子操作**：申领创建时即扣减库存（"预留"），审批拒绝时自动回滚，保证数据一致。
4. **类型安全**：领域模型、Service 接口、Context 全部强类型；`tsc -b --noEmit` 0 错误。
5. **健壮性**：表单字段双向校验（前端校验 + Service 层守卫），所有列表页带空状态提示。

