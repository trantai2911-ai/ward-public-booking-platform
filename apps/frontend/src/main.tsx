import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BookingWizardPage } from './features/appointment-booking/BookingWizardPage';
import './index.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5000,
      gcTime: 900000,
    },
  },
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-slate-900 text-slate-100 font-sans antialiased">
        {/* Civic Navigation Bar */}
        <header className="bg-gov-navy border-b border-slate-700 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald text-slate-950 font-extrabold rounded-lg flex items-center justify-center font-heading">
              UBND
            </div>
            <div>
              <h1 className="font-bold text-white text-base leading-none font-heading">
                ỦY BAN NHÂN DÂN PHƯỜNG BẾN NGHÉ
              </h1>
              <p className="text-[11px] text-emerald-400 mt-1 font-mono">
                CỔNG ĐẶT LỊCH HẸN TRỰC TUYẾN • TÍCH HỢP ĐỊNH DANH VNEID
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-crimson/10 border border-crimson/30 px-3 py-1.5 rounded-full text-xs font-bold text-crimson">
            ★ VNeID Level 2 Connected
          </div>
        </header>

        {/* Main Content Area */}
        <main>
          <BookingWizardPage />
        </main>
      </div>
    </QueryClientProvider>
  </React.StrictMode>
);
