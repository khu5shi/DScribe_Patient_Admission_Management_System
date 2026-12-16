import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { patientService } from '../services/patientService';
import { PatientForm } from './PatientForm';

vi.mock('../services/patientService', () => ({
  patientService: {
    getWards: vi.fn(),
    getDepartments: vi.fn(),
    getDoctors: vi.fn(),
  },
}));

const renderWithQuery = (ui) => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>{ui}</QueryClientProvider>
  );
};

describe('PatientForm', () => {
  beforeEach(() => {
    patientService.getWards.mockResolvedValue([
      { id: 'w1', name: 'General Ward' },
    ]);
    patientService.getDepartments.mockResolvedValue([
      { id: 'd1', name: 'Cardiology' },
      { id: 'd2', name: 'Neurology' },
    ]);
    patientService.getDoctors.mockImplementation((deptId) => {
      if (deptId === 'd1') {
        return Promise.resolve([
          { id: 'doc1', name: 'Dr. Sharma', department_id: 'd1' },
        ]);
      }
      if (deptId === 'd2') {
        return Promise.resolve([
          { id: 'doc2', name: 'Dr. Verma', department_id: 'd2' },
        ]);
      }
      return Promise.resolve([]);
    });
  });

  it('shows validation errors on empty submit and clears doctor when department changes', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    renderWithQuery(<PatientForm onSubmit={onSubmit} onCancel={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: /save patient/i }));
    expect(
      await screen.findByText(/name must be between 2 and 80 characters/i)
    ).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();

    const deptSelect = screen.getByLabelText(/department/i);
    await waitFor(() => expect(deptSelect.options.length).toBeGreaterThan(1));

    await user.selectOptions(deptSelect, 'd1');
    const doctorSelect = screen.getByLabelText(/doctor/i);
    await waitFor(() =>
      expect(
        screen.getByRole('option', { name: 'Dr. Sharma' })
      ).toBeInTheDocument()
    );
    await user.selectOptions(doctorSelect, 'doc1');
    expect(doctorSelect.value).toBe('doc1');

    await user.selectOptions(deptSelect, 'd2');
    expect(doctorSelect.value).toBe('');
  });

  it('keeps saved doctor selected when editing', async () => {
    renderWithQuery(
      <PatientForm
        initialData={{
          name: 'Priya Nair',
          age: 29,
          gender: 'Female',
          ward_id: 'w1',
          department_id: 'd2',
          doctor_id: 'doc2',
          admission_date: '2026-12-15',
          status: 'Admitted',
        }}
        onSubmit={vi.fn()}
        onCancel={vi.fn()}
      />
    );

    const doctorSelect = screen.getByLabelText(/doctor/i);
    await waitFor(() => expect(doctorSelect.value).toBe('doc2'));
  });
});
