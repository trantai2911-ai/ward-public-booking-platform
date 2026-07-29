import type { Meta, StoryObj } from '@storybook/react';
import { Button } from './Button';

const meta: Meta<typeof Button> = {
  title: 'Design System/Button',
  component: Button,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'vneid', 'secondary', 'outline'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Primary: Story = {
  args: {
    children: 'Đặt Lịch Hẹn Ngay',
    variant: 'primary',
    size: 'md',
  },
};

export const VNeIDLogin: Story = {
  args: {
    children: '★ Đăng nhập VNeID',
    variant: 'vneid',
    size: 'md',
  },
};
