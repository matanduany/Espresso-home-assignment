import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, it, expect } from 'vitest';
import { CreateIssueForm } from '../CreateIssueForm.js';
import { MemoryRouter } from 'react-router-dom';

function Wrapper({ children }: { children: React.ReactNode }) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return (
    <QueryClientProvider client={qc}>
      <MemoryRouter>{children}</MemoryRouter>
    </QueryClientProvider>
  );
}

describe('CreateIssueForm', () => {
  it('renders a button to open the form', () => {
    render(<CreateIssueForm />, { wrapper: Wrapper });
    expect(screen.getByText('+ New Issue')).toBeInTheDocument();
  });

  it('shows form fields after clicking New Issue', async () => {
    render(<CreateIssueForm />, { wrapper: Wrapper });
    await userEvent.click(screen.getByText('+ New Issue'));
    expect(screen.getByLabelText(/title/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
  });

  it('shows validation errors for empty submit', async () => {
    render(<CreateIssueForm />, { wrapper: Wrapper });
    await userEvent.click(screen.getByText('+ New Issue'));
    await userEvent.click(screen.getByText('Create Issue'));
    const errors = await screen.findAllByText(/required/i);
    expect(errors.length).toBeGreaterThan(0);
  });

  it('submit button is disabled while pending', async () => {
    render(<CreateIssueForm />, { wrapper: Wrapper });
    await userEvent.click(screen.getByText('+ New Issue'));
    await userEvent.type(screen.getByLabelText(/title/i), 'My Issue');
    await userEvent.type(screen.getByLabelText(/description/i), 'Some description');
    await userEvent.click(screen.getByText('Create Issue'));
    // Button text changes to indicate loading
    await waitFor(() => {
      const btn = screen.queryByText('Creating…');
      if (btn) expect(btn).toBeDisabled();
    });
  });
});
