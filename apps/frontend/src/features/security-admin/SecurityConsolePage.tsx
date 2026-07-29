import React, { useState, useEffect } from 'react';
import { fetchAdminUsers, fetchAdminRoles, createAdminUser } from './api/security-api';
import { SystemUser, SystemRole } from './types';
import { Button } from '../../shared/components/Button';

export const SecurityConsolePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'users' | 'roles' | 'matrix'>('users');
  const [users, setUsers] = useState<SystemUser[]>([]);
  const [roles, setRoles] = useState<SystemRole[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [msg, setMsg] = useState<string | null>(null);

  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');

  useEffect(() => {
    fetchAdminUsers().then(setUsers).catch(() => {});
    fetchAdminRoles().then(setRoles).catch(() => {});
  }, []);

  const handleCreateUser = async () => {
    if (!username || !fullName) return;
    setLoading(true);
    try {
      await createAdminUser({
        username,
        full_name: fullName,
        email: email || `${username}@tphcm.gov.vn`,
        roles: ['COUNTER_OFFICER'],
      });
      setMsg('Đã khởi tạo tài khoản người dùng thành công');
      setUsername('');
      setFullName('');
      setEmail('');
      fetchAdminUsers().then(setUsers);
    } catch {
      setMsg('Lỗi khi tạo tài khoản');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-white font-heading">BẢNG QUẢN TRỊ BẢO MẬT & PHÂN QUYỀN RBAC</h1>
          <p className="text-xs text-slate-400">Ủy ban nhân dân Phường Bến Nghé • Quản lý Tài khoản, Vai trò & Ma trận Quyền hạn</p>
        </div>
        <span className="px-3 py-1 bg-crimson/20 text-crimson text-xs font-bold rounded-full border border-crimson/30 flex items-center gap-1.5">
          🔒 Bảo mật Cấp Chính phủ
        </span>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-700 mb-6 gap-4">
        <button
          onClick={() => setActiveTab('users')}
          className={`pb-3 text-sm font-bold border-b-2 transition-all ${
            activeTab === 'users' ? 'border-emerald-500 text-emerald-400' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          👥 Danh sách Tài khoản ({users.length})
        </button>
        <button
          onClick={() => setActiveTab('roles')}
          className={`pb-3 text-sm font-bold border-b-2 transition-all ${
            activeTab === 'roles' ? 'border-emerald-500 text-emerald-400' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          🔑 Vai trò Hệ thống ({roles.length})
        </button>
        <button
          onClick={() => setActiveTab('matrix')}
          className={`pb-3 text-sm font-bold border-b-2 transition-all ${
            activeTab === 'matrix' ? 'border-emerald-500 text-emerald-400' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          🧩 Ma trận Phân quyền (Permission Matrix)
        </button>
      </div>

      {msg && (
        <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm font-semibold flex justify-between">
          <span>✓ {msg}</span>
          <button onClick={() => setMsg(null)} className="text-xs underline">Đóng</button>
        </div>
      )}

      {/* Tab 1: Users */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 shadow-lg">
            <h3 className="text-sm font-bold text-white mb-3">Tạo mới Tài khoản Cán bộ / Nhân viên</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
              <input
                type="text"
                placeholder="Tên đăng nhập (Username)"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="bg-slate-900 border border-slate-700 text-white rounded-lg p-2 text-xs"
              />
              <input
                type="text"
                placeholder="Họ và tên cán bộ"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="bg-slate-900 border border-slate-700 text-white rounded-lg p-2 text-xs"
              />
              <input
                type="email"
                placeholder="Email công vụ"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-slate-900 border border-slate-700 text-white rounded-lg p-2 text-xs"
              />
            </div>
            <Button variant="secondary" size="sm" disabled={loading} onClick={handleCreateUser}>
              + Khởi tạo Tài khoản
            </Button>
          </div>

          <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden shadow-lg">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-900 text-slate-400 uppercase font-mono border-b border-slate-700">
                <tr>
                  <th className="p-3">Username</th>
                  <th className="p-3">Họ tên Cán bộ</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Vai trò (Roles)</th>
                  <th className="p-3">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-700/50">
                    <td className="p-3 font-mono font-bold text-emerald-400">{u.username}</td>
                    <td className="p-3 font-semibold text-white">{u.full_name}</td>
                    <td className="p-3 font-mono text-slate-400">{u.email}</td>
                    <td className="p-3">
                      <div className="flex gap-1 flex-wrap">
                        {u.roles.map((r) => (
                          <span key={r} className="px-2 py-0.5 rounded bg-gov-navy text-emerald-400 text-[10px] font-bold">
                            {r}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-bold">
                        {u.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Roles */}
      {activeTab === 'roles' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {roles.map((r) => (
            <div key={r.role_code} className="bg-slate-800 border border-slate-700 rounded-xl p-5 shadow-lg">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-bold text-white font-heading">{r.role_name}</h3>
                <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-slate-900 text-slate-400">{r.role_code}</span>
              </div>
              <div className="text-xs text-slate-400 mb-3">Quyền hạn cấp phát ({r.permissions.length}):</div>
              <div className="flex gap-1.5 flex-wrap">
                {r.permissions.map((p) => (
                  <span key={p} className="px-2 py-0.5 bg-slate-900 text-amber-400 text-[10px] font-mono rounded">
                    {p}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: Permission Matrix */}
      {activeTab === 'matrix' && (
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-lg">
          <h3 className="text-sm font-bold text-white mb-4">MA TRẬN QUYỀN HẠN TOÀN HỆ THỐNG (PERMISSION MATRIX)</h3>
          <div className="text-xs text-slate-400 mb-4">
            Được kiểm soát tự động tại Policy Enforcement Point (PEP) Middleware.
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border border-slate-700">
              <thead className="bg-slate-900 text-slate-300 font-mono">
                <tr>
                  <th className="p-3 border-b border-slate-700">Permission Code</th>
                  <th className="p-3 border-b border-slate-700">Citizen</th>
                  <th className="p-3 border-b border-slate-700">Counter Officer</th>
                  <th className="p-3 border-b border-slate-700">Ward Admin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                <tr>
                  <td className="p-3 font-mono text-emerald-400">appointment.create</td>
                  <td className="p-3 text-emerald-400 font-bold">✓ ALLOW</td>
                  <td className="p-3 text-emerald-400 font-bold">✓ ALLOW</td>
                  <td className="p-3 text-emerald-400 font-bold">✓ ALLOW</td>
                </tr>
                <tr>
                  <td className="p-3 font-mono text-emerald-400">queue.call</td>
                  <td className="p-3 text-slate-600">✕ DENY</td>
                  <td className="p-3 text-emerald-400 font-bold">✓ ALLOW</td>
                  <td className="p-3 text-emerald-400 font-bold">✓ ALLOW</td>
                </tr>
                <tr>
                  <td className="p-3 font-mono text-emerald-400">capacity.manage</td>
                  <td className="p-3 text-slate-600">✕ DENY</td>
                  <td className="p-3 text-slate-600">✕ DENY</td>
                  <td className="p-3 text-emerald-400 font-bold">✓ ALLOW</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
