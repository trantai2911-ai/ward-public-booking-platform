import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { Button } from '../../src/shared/components/Button';

describe('Button Component Unit Tests', () => {
  it('renders button text correctly', () => {
    render(<Button>Xác nhận Đặt lịch</Button>);
    expect(screen.getByRole('button', { name: /Xác nhận Đặt lịch/i })).toBeInTheDocument();
  });

  it('applies correct VNeID variant styles', () => {
    render(<Button variant="vneid">VNeID Login</Button>);
    const button = screen.getByRole('button', { name: /VNeID Login/i });
    expect(button).toHaveClass('from-crimson');
  });
});
