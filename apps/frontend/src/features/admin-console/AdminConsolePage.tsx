import React, { useState, useEffect } from 'react';
import {
  fetchAdminProcedures,
  createAdminProcedure,
  fetchCapacityConfig,
  updateCapacityConfig,
  fetchHolidays,
  addHoliday,
} from './api/admin-api';
import { AdminProcedure, CapacityConfig, HolidayItem } from './types';
import { Button } from '../../shared/components/Button';

export const AdminConsolePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'procedures' | 'capacity' | 'holidays'>('procedures');

  const [procedures, setProcedures] = useState<AdminProcedure[]>([]);
  const [capacity, setCapacity] = useState<CapacityConfig>({
    max_slots_per_window: 5,
    slot_duration_minutes: 30,
    booking_advance_days: 14,
    max_active_bookings_per_citizen: 2,
  });
  const [holidays, setHolidays] = useState<HolidayItem[]>([]);

  const [loading, setLoading] = useState<boolean>(false);
  const [msg, setMsg] = useState<string | null>(null);

  // New procedure form
  const [newCode, setNewCode] = useState('');
  const [newName, setNewName] = useState('');
  const [newCat, setNewCat] = useState('Tư pháp - Hộ tịch');

  useEffect(() => {
    fetchAdminProcedures().then(setProcedures).catch(() => {});
    fetchCapacityConfig().then(setCapacity).catch(() => {});
    fetchHolidays().then(setHolidays).catch(() => {});
  }, []);

  const handleCreateProc = async () => {
    if (!newCode || !newName) return;
    setLoading(true);
    try {
      await createAdminProcedure({
        code: newCode,
        name: newName,
        category: newCat,
        description: `Thủ tục ${newName}`,
        processing_days: 1,
        fee: 0,
        required_docs: ['Giấy tờ cá nhân', 'VNeID Mức 2'],
      });
      setMsg('Đã tạo mới thủ tục hành chính thành công');
      setNewCode('');
      setNewName('');
      fetchAdminProcedures().then(setProcedures);
    } catch {
      setMsg('Lỗi khi tạo thủ tục');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveCapacity = async () => {
    setLoading(true);
    try {
      await updateCapacityConfig(capacity);
      setMsg('Đã cập nhật cấu hình năng lực tiếp nhận');
    } catch {
      setMsg('Lỗi khi cập nhật cấu hình');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-white font-heading">BẢNG QUẢN TRỊ CẤU HÌNH HỆ THỐNG</h1>
          <p className="text-xs text-slate-400">Ủy ban nhân dân Phường Bến Nghé • Quản lý Thủ tục & Năng lực Tiếp nhận</p>
        </div>
        <span className="px-3 py-1 bg-gov-navy text-emerald-400 text-xs font-bold rounded-full border border-slate-700">
          Chế độ Quản trị viên
        </span>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-700 mb-6 gap-4">
        <button
          onClick={() => setActiveTab('procedures')}
          className={`pb-3 text-sm font-bold border-b-2 transition-all ${
            activeTab === 'procedures' ? 'border-emerald-500 text-emerald-400' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          📋 Danh mục Thủ tục ({procedures.length})
        </button>
        <button
          onClick={() => setActiveTab('capacity')}
          className={`pb-3 text-sm font-bold border-b-2 transition-all ${
            activeTab === 'capacity' ? 'border-emerald-500 text-emerald-400' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          ⚙️ Cấu hình Năng lực Slot & Quota
        </button>
        <button
          onClick={() => setActiveTab('holidays')}
          className={`pb-3 text-sm font-bold border-b-2 transition-all ${
            activeTab === 'holidays' ? 'border-emerald-500 text-emerald-400' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          🗓️ Lịch Nghỉ lễ & Nghỉ đặc biệt ({holidays.length})
        </button>
      </div>

      {msg && (
        <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm font-semibold flex justify-between">
          <span>✓ {msg}</span>
          <button onClick={() => setMsg(null)} className="text-xs underline">Đóng</button>
        </div>
      )}

      {/* Tab 1: Procedures */}
      {activeTab === 'procedures' && (
        <div className="space-y-6">
          {/* Create Procedure Box */}
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 shadow-lg">
            <h3 className="text-sm font-bold text-white mb-3">Thêm Thủ tục Hành chính Mới</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
              <input
                type="text"
                placeholder="Mã thủ tục (e.g. TP-03)"
                value={newCode}
                onChange={(e) => setNewCode(e.target.value)}
                className="bg-slate-900 border border-slate-700 text-white rounded-lg p-2 text-xs"
              />
              <input
                type="text"
                placeholder="Tên thủ tục hành chính"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="bg-slate-900 border border-slate-700 text-white rounded-lg p-2 text-xs"
              />
              <select
                value={newCat}
                onChange={(e) => setNewCat(e.target.value)}
                className="bg-slate-900 border border-slate-700 text-white rounded-lg p-2 text-xs"
              >
                <option value="Tư pháp - Hộ tịch">Tư pháp - Hộ tịch</option>
                <option value="Chứng thực & Sao y">Chứng thực & Sao y</option>
                <option value="Đất đai - Địa chính">Đất đai - Địa chính</option>
              </select>
            </div>
            <Button variant="secondary" size="sm" disabled={loading} onClick={handleCreateProc}>
              + Tạo Thủ tục Mới
            </Button>
          </div>

          {/* Procedures Table */}
          <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden shadow-lg">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-900 text-slate-400 uppercase font-mono border-b border-slate-700">
                <tr>
                  <th className="p-3">Mã</th>
                  <th className="p-3">Tên Thủ tục</th>
                  <th className="p-3">Danh mục</th>
                  <th className="p-3">Xử lý (Ngày)</th>
                  <th className="p-3">Lệ phí</th>
                  <th className="p-3">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {procedures.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-700/50">
                    <td className="p-3 font-mono font-bold text-emerald-400">{p.code}</td>
                    <td className="p-3 font-semibold text-white">{p.name}</td>
                    <td className="p-3 text-slate-400">{p.category}</td>
                    <td className="p-3 font-mono">{p.processing_days} ngày</td>
                    <td className="p-3 font-mono">{p.fee === 0 ? 'Miễn phí' : `${p.fee.toLocaleString()} VNĐ`}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-bold">
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Capacity */}
      {activeTab === 'capacity' && (
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-lg max-w-xl space-y-4">
          <h3 className="text-sm font-bold text-white mb-4">Cấu hình Năng lực Tiếp nhận Khung giờ & Quota</h3>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Số lượt tiếp nhận tối đa/khung giờ 30 phút:</label>
            <input
              type="number"
              value={capacity.max_slots_per_window}
              onChange={(e) => setCapacity({ ...capacity, max_slots_per_window: parseInt(e.target.value) || 5 })}
              className="bg-slate-900 border border-slate-700 text-white rounded-lg p-2.5 text-sm w-full font-mono"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Hạn mức số lịch hẹn đang chờ tối đa/công dân:</label>
            <input
              type="number"
              value={capacity.max_active_bookings_per_citizen}
              onChange={(e) => setCapacity({ ...capacity, max_active_bookings_per_citizen: parseInt(e.target.value) || 2 })}
              className="bg-slate-900 border border-slate-700 text-white rounded-lg p-2.5 text-sm w-full font-mono"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Số ngày cho phép đặt trước tối đa:</label>
            <input
              type="number"
              value={capacity.booking_advance_days}
              onChange={(e) => setCapacity({ ...capacity, booking_advance_days: parseInt(e.target.value) || 14 })}
              className="bg-slate-900 border border-slate-700 text-white rounded-lg p-2.5 text-sm w-full font-mono"
            />
          </div>

          <Button variant="secondary" disabled={loading} onClick={handleSaveCapacity}>
            Lưu Cấu hình Năng lực
          </Button>
        </div>
      )}

      {/* Tab 3: Holidays */}
      {activeTab === 'holidays' && (
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-lg max-w-xl">
          <h3 className="text-sm font-bold text-white mb-4">Danh mục Ngày nghỉ Lễ Quốc gia</h3>
          <div className="space-y-2">
            <div className="p-3 bg-slate-900 rounded-lg flex justify-between text-xs text-slate-300">
              <span className="font-bold text-amber-400">02/09/2026</span>
              <span>Quốc khánh nước CHXHCN Việt Nam</span>
            </div>
            <div className="p-3 bg-slate-900 rounded-lg flex justify-between text-xs text-slate-300">
              <span className="font-bold text-amber-400">30/04/2026</span>
              <span>Ngày Giải phóng miền Nam, thống nhất đất nước</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
