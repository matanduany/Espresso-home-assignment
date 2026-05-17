import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { Pagination } from '../Pagination.js';

const makePagination = (overrides = {}) => ({
  page: 1,
  pageSize: 20,
  total: 137,
  totalPages: 7,
  hasNext: true,
  hasPrev: false,
  ...overrides,
});

describe('Pagination', () => {
  it('renders page numbers when totalPages <= 10', () => {
    render(<Pagination pagination={makePagination()} onPageChange={vi.fn()} />);
    expect(screen.getByText('7')).toBeInTheDocument();
  });

  it('disables prev on first page', () => {
    render(<Pagination pagination={makePagination({ page: 1, hasPrev: false })} onPageChange={vi.fn()} />);
    expect(screen.getByLabelText('Previous page')).toBeDisabled();
  });

  it('disables next on last page', () => {
    render(<Pagination pagination={makePagination({ page: 7, hasNext: false, hasPrev: true })} onPageChange={vi.fn()} />);
    expect(screen.getByLabelText('Next page')).toBeDisabled();
  });

  it('calls onPageChange when next is clicked', async () => {
    const onPageChange = vi.fn();
    render(<Pagination pagination={makePagination()} onPageChange={onPageChange} />);
    await userEvent.click(screen.getByLabelText('Next page'));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it('renders ellipsis form when totalPages > 10', () => {
    render(
      <Pagination
        pagination={makePagination({ page: 5, totalPages: 23, hasNext: true, hasPrev: true })}
        onPageChange={vi.fn()}
      />,
    );
    expect(screen.getAllByText('…').length).toBeGreaterThan(0);
  });

  it('marks active page with aria-current', () => {
    render(<Pagination pagination={makePagination({ page: 3, hasPrev: true })} onPageChange={vi.fn()} />);
    const activePage = screen.getByRole('button', { name: '3' });
    expect(activePage).toHaveAttribute('aria-current', 'page');
  });
});
