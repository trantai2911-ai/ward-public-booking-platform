import React from 'react';
import { Button } from '../../shared/components/Button';

export const AccessDeniedScreen: React.FC = () => {
  return (
    <div className="max-w-md mx-auto my-12 bg-slate-800 border border-crimson/40 rounded-2xl p-8 shadow-2xl text-center">
      <div className="w-16 h-16 rounded-full bg-crimson/20 text-crimson font-extrabold text-2xl flex items-center justify-center mx-auto mb-4 border border-crimson/30">
        🛡️
      </div>
      <h2 className="text-xl font-bold text-white mb-2 font-heading">TRUY CẬP BỊ TỪ CHỐI (403 FORBIDDEN)</h2>
      <p className="text-xs text-slate-400 mb-6">
        Tài khoản của bạn không có quyền hạn truy cập tài nguyên hoặc thực thi thao tác này. Vui lòng liên hệ Quản trị viên hệ thống để cấp quyền RBAC.
      </p>
      <Button variant="outline" onClick={() => window.history.back()}>
        ← Quay lại trang trước
      </Button>
    </div>
  );
};
