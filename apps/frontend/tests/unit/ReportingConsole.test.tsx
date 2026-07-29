import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { ReportingConsolePage } from '../../src/features/reporting-analytics/ReportingConsolePage';

describe('ReportingConsolePage Unit Tests', () => {
  it('renders executive dashboard title and KPI card labels', () => {
    render(<ReportingConsolePage />);
    expect(screen.getByText(/BẢNG ĐIỀU HÀNH BÁO CÁO THỐNG KÊ & ANALYTICS/i)).toBeInTheDocument();
    expect(screen.getByText(/TỔNG LƯỢT HẸN HÔM NAY/i)).toBeInTheDocument();
  });
});
