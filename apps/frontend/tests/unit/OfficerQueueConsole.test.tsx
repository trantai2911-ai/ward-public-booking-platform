import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { OfficerQueueConsolePage } from '../../src/features/officer-dashboard/OfficerQueueConsolePage';

describe('OfficerQueueConsolePage Unit Tests', () => {
  it('renders queue console heading', () => {
    render(<OfficerQueueConsolePage />);
    expect(screen.getByText(/LƯỢT ĐANG PHỤC VỤ/i)).toBeInTheDocument();
    expect(screen.getByText(/DANH SÁCH CHỜ TIẾP ĐÓN/i)).toBeInTheDocument();
  });
});
