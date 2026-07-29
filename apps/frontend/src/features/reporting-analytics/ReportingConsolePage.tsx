import React, { useState, useEffect } from 'react';
import { fetchDashboardKPIs, fetchOfficerProductivity, triggerCSVExport } from './api/reporting-api';
import { DashboardKPIs, OfficerProductivity } from './types';
import { Button } from '../../shared/components/Button';

export const ReportingConsolePage: React.FC = () => {
  const [kpis, setKpis] = useState<DashboardKPIs | null>(null);
  const [officers, setOfficers] = useState<OfficerProductivity[]>([]);

  useEffect(() => {
    fetchDashboardKPIs().then(setKpis).catch(() => {});
    fetchOfficerProductivity().then(setOfficers).catch(() => {});
  }, []);

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-white font-heading">BẢNG ĐIỀU HÀNH BÁO CÁO THỐNG KÊ & ANALYTICS</h1>
          <p className="text-xs text-slate-400">Ủy ban nhân dân Phường Bến Nghé • Chỉ số KPI Phục vụ Hành chính công Real-time</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => triggerCSVExport('appointments')}>
            📥 Xuất CSV Lịch hẹn
          </Button>
          <Button variant="secondary" size="sm" onClick={() => triggerCSVExport('officers')}>
            📥 Xuất CSV Năng suất Cán bộ
          </Button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 shadow-lg">
          <div className="text-xs text-slate-400 font-semibold mb-1">TỔNG LƯỢT HẸN HÔM NAY</div>
          <div className="text-3xl font-black text-amber-400 font-mono">{kpis?.total_appointments_today || 0}</div>
          <div className="text-[10px] text-emerald-400 mt-2 font-mono">↑ +14.2% so với hôm qua</div>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 shadow-lg">
          <div className="text-xs text-slate-400 font-semibold mb-1">CÔNG DÂN ĐANG CHỜ PHỤC VỤ</div>
          <div className="text-3xl font-black text-emerald-400 font-mono">{kpis?.waiting_citizens_count || 0}</div>
          <div className="text-[10px] text-slate-400 mt-2">Thời gian chờ TB: {kpis?.average_waiting_time_minutes || 0} phút</div>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 shadow-lg">
          <div className="text-xs text-slate-400 font-semibold mb-1">ĐÃ HOÀN THÀNH PHỤC VỤ</div>
          <div className="text-3xl font-black text-white font-mono">{kpis?.completed_services_count || 0}</div>
          <div className="text-[10px] text-slate-400 mt-2">Thời gian xử lý TB: {kpis?.average_service_time_minutes || 0} phút</div>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 shadow-lg">
          <div className="text-xs text-slate-400 font-semibold mb-1">TỶ LỆ CHỦYỂN TIN THÀNH CÔNG</div>
          <div className="text-3xl font-black text-emerald-400 font-mono">{kpis?.notification_delivery_rate_percent || 100}%</div>
          <div className="text-[10px] text-emerald-400 mt-2 font-mono">● Động cơ Outbox Relay Hoạt động</div>
        </div>
      </div>

      {/* Main Grid: Charts & Officer Productivity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Trend Chart Visualizer */}
        <div className="lg:col-span-2 bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-lg">
          <h3 className="text-sm font-bold text-white mb-4">BIỂU ĐỒ PHÂN BỔ LƯỢT TIẾP ĐÓN THEO KHUNG GIỜ</h3>
          <div className="h-48 flex items-end gap-3 pt-6 border-b border-slate-700 pb-2 px-4">
            <div className="flex-1 bg-emerald-500/20 hover:bg-emerald-500/40 rounded-t h-[40%] text-center font-mono text-[10px] text-emerald-400 pt-1">12</div>
            <div className="flex-1 bg-amber-500/30 hover:bg-amber-500/50 rounded-t h-[90%] text-center font-mono text-[10px] text-amber-400 pt-1">28</div>
            <div className="flex-1 bg-amber-500/30 hover:bg-amber-500/50 rounded-t h-[80%] text-center font-mono text-[10px] text-amber-400 pt-1">24</div>
            <div className="flex-1 bg-emerald-500/20 hover:bg-emerald-500/40 rounded-t h-[50%] text-center font-mono text-[10px] text-emerald-400 pt-1">14</div>
            <div className="flex-1 bg-emerald-500/20 hover:bg-emerald-500/40 rounded-t h-[60%] text-center font-mono text-[10px] text-emerald-400 pt-1">18</div>
            <div className="flex-1 bg-amber-500/30 hover:bg-amber-500/50 rounded-t h-[75%] text-center font-mono text-[10px] text-amber-400 pt-1">22</div>
            <div className="flex-1 bg-emerald-500/20 hover:bg-emerald-500/40 rounded-t h-[50%] text-center font-mono text-[10px] text-emerald-400 pt-1">15</div>
          </div>
          <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-2 px-2">
            <span>08:00</span>
            <span>09:00 (Đỉnh)</span>
            <span>10:00</span>
            <span>11:00</span>
            <span>13:30</span>
            <span>14:30</span>
            <span>15:30</span>
          </div>
        </div>

        {/* Right Col: Officer Productivity Leaderboard */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 shadow-lg">
          <h3 className="text-sm font-bold text-white mb-4">NĂNG SUẤT PHỤC VỤ CỦA CÁN BỘ QUẦY</h3>
          <div className="space-y-3">
            {officers.map((o) => (
              <div key={o.officer_id} className="p-3 bg-slate-900 border border-slate-700/80 rounded-lg">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-bold text-white text-xs">{o.officer_name}</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-gov-navy text-emerald-400">{o.counter_id}</span>
                </div>
                <div className="flex justify-between text-[11px] text-slate-400 font-mono mt-2">
                  <span>Hồ sơ xong: <strong className="text-amber-400">{o.completed_count}</strong></span>
                  <span>Xử lý TB: <strong>{o.average_handle_time_minutes} m</strong></span>
                  <span>Đánh giá: <strong className="text-emerald-400">★ {o.satisfaction_rating}</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
