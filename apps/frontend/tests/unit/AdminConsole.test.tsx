import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { AdminConsolePage } from '../../src/features/admin-console/AdminConsolePage';

describe('AdminConsolePage Unit Tests', () => {
  it('renders admin console title and tabs', () => {
    render(<AdminConsolePage />);
    expect(screen.getByText(/BẢNG QUẢN TRỊ CẤU HÌNH HỆ THỐNG/i)).toBeInTheDocument();
    expect(screen.getByText(/Danh mục Thủ tục/i)).toBeInTheDocument();
  });
});
