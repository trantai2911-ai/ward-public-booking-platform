import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { ProcedureSelector } from '../../src/features/appointment-booking/components/ProcedureSelector';

describe('ProcedureSelector Unit Tests', () => {
  const mockProcedures = [
    {
      id: 'proc-01',
      code: 'TP-01',
      name: 'Đăng ký kết hôn lần đầu',
      category: 'Tư pháp - Hộ tịch',
      description: 'Giải quyết đăng ký kết hôn',
      processing_days: 1,
      fee: 0,
      required_docs: ['Tờ khai đăng ký kết hôn'],
    },
  ];

  it('renders procedures catalog correctly', () => {
    render(<ProcedureSelector procedures={mockProcedures} selectedProcedureId={null} onSelect={() => {}} />);
    expect(screen.getByText('Đăng ký kết hôn lần đầu')).toBeInTheDocument();
    expect(screen.getByText('TP-01')).toBeInTheDocument();
  });
});
