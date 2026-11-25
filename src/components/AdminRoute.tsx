import React, { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Loader2 } from 'lucide-react';

interface AdminRouteProps {
  children: React.ReactNode;
  onRedirectLogin: () => void;
  onRedirectHome: () => void;
}

/**
 * Route guard component for /admin/*:
 * - While authService.me() is verifying the session, displays a clean loading indicator.
 * - If not logged in (!user), redirects to /login with replace: true.
 * - If logged in as customer (user.role !== 'admin'), redirects to / with replace: true.
 */
export const AdminRoute: React.FC<AdminRouteProps> = ({
  children,
  onRedirectLogin,
  onRedirectHome,
}) => {
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      onRedirectLogin();
    } else if (user.role !== 'admin') {
      onRedirectHome();
    }
  }, [isLoading, user, onRedirectLogin, onRedirectHome]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 px-6">
        <div className="glass-card rounded-2xl px-6 py-5 flex items-center gap-3 text-sm font-medium text-[#0A1F44]">
          <Loader2 className="w-4 h-4 text-[#0B5CD5] animate-spin" />
          <span>Đang xác thực quyền truy cập...</span>
        </div>
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return null;
  }

  return <>{children}</>;
};
