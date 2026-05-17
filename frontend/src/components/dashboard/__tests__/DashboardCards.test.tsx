import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { DashboardCards } from '../DashboardCards.js';

const mockData = {
  byStatus: { open: 5, in_progress: 3, resolved: 10 },
  bySeverity: { minor: 7, major: 4, critical: 7 },
};

describe('DashboardCards', () => {
  it('renders all 6 summary cards', () => {
    render(<DashboardCards data={mockData} isLoading={false} isError={false} />);
    expect(screen.getByText('Open')).toBeInTheDocument();
    expect(screen.getByText('In Progress')).toBeInTheDocument();
    expect(screen.getByText('Resolved')).toBeInTheDocument();
    expect(screen.getByText('Minor')).toBeInTheDocument();
    expect(screen.getByText('Major')).toBeInTheDocument();
    expect(screen.getByText('Critical')).toBeInTheDocument();
  });

  it('displays correct counts', () => {
    render(<DashboardCards data={mockData} isLoading={false} isError={false} />);
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('10')).toBeInTheDocument();
  });

  it('shows error state', () => {
    render(<DashboardCards data={undefined} isLoading={false} isError={true} />);
    expect(screen.getByText(/failed to load/i)).toBeInTheDocument();
  });

  it('shows zeros when data is undefined (loading)', () => {
    render(<DashboardCards data={undefined} isLoading={false} isError={false} />);
    const zeros = screen.getAllByText('0');
    expect(zeros.length).toBe(6);
  });
});
