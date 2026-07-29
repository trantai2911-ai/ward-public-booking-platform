import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { NotificationConsolePage } from '../../src/features/notification-admin/NotificationConsolePage';

describe('NotificationConsolePage Unit Tests', () => {
  it('renders notification console title and summary metrics', () => {
    render(<NotificationConsolePage />);
    expect(screen.getByText(/BẢNG QUẢN TRỊ NỀN TẢNG THÔNG BÁO ĐA KÊNH/i)).toBeInTheDocument();
    expect(screen.getByText(/TỔNG THÔNG BÁO ĐÃ PHÁT/i)).toBeInTheDocument();
  });
});
