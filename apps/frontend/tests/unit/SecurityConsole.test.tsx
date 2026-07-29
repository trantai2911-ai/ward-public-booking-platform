import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { SecurityConsolePage } from '../../src/features/security-admin/SecurityConsolePage';

describe('SecurityConsolePage Unit Tests', () => {
  it('renders security console title and tabs', () => {
    render(<SecurityConsolePage />);
    expect(screen.getByText(/BẢNG QUẢN TRỊ BẢO MẬT & PHÂN QUYỀN RBAC/i)).toBeInTheDocument();
    expect(screen.getByText(/Danh sách Tài khoản/i)).toBeInTheDocument();
  });
});
