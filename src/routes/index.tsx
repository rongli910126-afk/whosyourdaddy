import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import MainLayout from '@/components/Layout/MainLayout';
import LoginPage from '@/pages/Login/LoginPage';
import DashboardPage from '@/pages/Dashboard/DashboardPage';
import SupplyManagementPage from '@/pages/SupplyManagement/SupplyManagementPage';
import RequisitionPage from '@/pages/Requisition/RequisitionPage';
import ApprovalPage from '@/pages/Approval/ApprovalPage';
import HistoryPage from '@/pages/History/HistoryPage';
import MyRequisitionsPage from '@/pages/MyRequisitions/MyRequisitionsPage';
import NotFoundPage from '@/pages/NotFound/NotFoundPage';
import ProtectedRoute from './ProtectedRoute';

export default function AppRoutes() {
  const { isAuthenticated, user } = useAuth();
  const homePath = isAuthenticated
    ? user?.role === 'admin'
      ? '/admin/dashboard'
      : '/employee/dashboard'
    : '/login';

  return (
    <Routes>
      <Route path="/" element={<Navigate to={homePath} replace />} />
      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/admin"
        element={
          <ProtectedRoute role="admin">
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="supplies" element={<SupplyManagementPage />} />
        <Route path="approval" element={<ApprovalPage />} />
        <Route path="history" element={<HistoryPage />} />
      </Route>

      <Route
        path="/employee"
        element={
          <ProtectedRoute role="employee">
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="requisition" element={<RequisitionPage />} />
        <Route path="my-requisitions" element={<MyRequisitionsPage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
