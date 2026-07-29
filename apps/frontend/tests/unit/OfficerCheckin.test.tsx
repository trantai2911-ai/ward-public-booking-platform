import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { QueueTicketDisplay } from '../../src/features/officer-dashboard/components/QueueTicketDisplay';

describe('QueueTicketDisplay Unit Tests', () => {
  const mockCheckinData = {
    appointment_id: 'app-01',
    ticket_code: 'HCP-20260729-1234',
    citizen_name: 'NGUYỄN VĂN A',
    citizen_cccd: '001098012345',
    procedure_name: 'Đăng ký kết hôn',
    queue_number: 'STT-015',
    status: 'CHECKED_IN',
    checked_in_at: '2026-07-29T08:30:00Z',
  };

  it('renders queue ticket STT number correctly', () => {
    render(<QueueTicketDisplay checkinData={mockCheckinData} />);
    expect(screen.getByText('STT-015')).toBeInTheDocument();
    expect(screen.getByText('NGUYỄN VĂN A')).toBeInTheDocument();
  });
});
