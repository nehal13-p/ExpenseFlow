
import { render, screen, within, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Recurring from '../pages/Recurring';

const today = new Date().toISOString().slice(0, 10);

const getDate = (offset) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.toISOString().slice(0, 10);
};

const samplePayments = [
  {
    id: 1,
    title: 'Netflix',
    category: 'Subscriptions',
    amount: 649,
    frequency: 'Monthly',
    nextDate: getDate(5)
  },
  {
    id: 2,
    title: 'Internet Bill',
    category: 'Internet',
    amount: 999,
    frequency: 'Monthly',
    nextDate: getDate(-2)
  },
  {
    id: 3,
    title: 'Electricity Bill',
    category: 'Utilities',
    amount: 1500,
    frequency: 'Monthly',
    nextDate: today
  }
];

function renderRecurring(payments = samplePayments) {
  const setPayments = vi.fn();

  render(
    <Recurring
      payments={payments}
      setPayments={setPayments}
    />
  );

  return setPayments;
}

describe('Recurring Payments Page', () => {
  test('displays all recurring payments', () => {
    renderRecurring();

    expect(screen.getByText('Netflix')).toBeInTheDocument();
    expect(screen.getByText('Internet Bill')).toBeInTheDocument();
    expect(screen.getByText('Electricity Bill')).toBeInTheDocument();
  });

  test('calculates total active payments', () => {
    renderRecurring();

    expect(screen.getByText('3')).toBeInTheDocument();
  });

  test('calculates total payment amount', () => {
    renderRecurring();

    expect(screen.getByText('₹3,148')).toBeInTheDocument();
  });

  test('calculates overdue payment count', () => {
    renderRecurring();

    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('Overdue')).toBeInTheDocument();
  });

  test('displays correct payment due statuses', () => {
    renderRecurring();

    expect(screen.getByText('Overdue')).toBeInTheDocument();
    expect(screen.getByText('Due today')).toBeInTheDocument();
    expect(screen.getByText('Upcoming')).toBeInTheDocument();
  });

  test('shows empty message when no payments exist', () => {
    renderRecurring([]);

    expect(
      screen.getByText(/No recurring payments yet/i)
    ).toBeInTheDocument();
  });

  test('adds a new recurring payment', async () => {
    const user = userEvent.setup();
    const setPayments = renderRecurring();

    await user.click(
      screen.getByRole('button', { name: 'Add Payment' })
    );

    await user.type(
      screen.getByPlaceholderText('e.g. Monthly Internet Bill'),
      'Spotify'
    );

    await user.selectOptions(
      screen.getAllByRole('combobox')[0],
      'Subscriptions'
    );

    await user.type(
      screen.getByPlaceholderText('e.g. 999'),
      '199'
    );

    await user.selectOptions(
      screen.getAllByRole('combobox')[1],
      'Yearly'
    );

    const paymentForm = screen
      .getByPlaceholderText('e.g. Monthly Internet Bill')
      .closest('form');

    await user.click(
      within(paymentForm).getByRole('button', {
        name: 'Add Payment'
      })
    );

    expect(setPayments).toHaveBeenCalled();

    const updater = setPayments.mock.calls[0][0];
    const updated = updater(samplePayments);

    expect(updated).toHaveLength(4);
    expect(updated[3].title).toBe('Spotify');
    expect(updated[3].category).toBe('Subscriptions');
    expect(updated[3].amount).toBe(199);
    expect(updated[3].frequency).toBe('Yearly');
    expect(updated[3].nextDate).toBe(today);
  });

  test('edits an existing recurring payment', async () => {
    const user = userEvent.setup();
    const setPayments = renderRecurring();

    const paymentRow = screen
      .getByText('Netflix')
      .closest('tr');

    await user.click(
      within(paymentRow).getByRole('button', {
        name: 'Edit Netflix'
      })
    );

    const nameInput = screen.getByPlaceholderText(
      'e.g. Monthly Internet Bill'
    );

    const amountInput = screen.getByPlaceholderText('e.g. 999');

    await user.clear(nameInput);
    await user.type(nameInput, 'Netflix Premium');

    await user.clear(amountInput);
    await user.type(amountInput, '799');

    await user.click(
      screen.getByRole('button', { name: 'Save Changes' })
    );

    expect(setPayments).toHaveBeenCalled();

    const updater = setPayments.mock.calls[0][0];
    const updated = updater(samplePayments);

    expect(updated[0].title).toBe('Netflix Premium');
    expect(updated[0].amount).toBe(799);
  });

  test('deletes a recurring payment after confirmation', async () => {
    const user = userEvent.setup();
    const setPayments = renderRecurring();

    vi.spyOn(window, 'confirm').mockReturnValue(true);

    const paymentRow = screen
      .getByText('Netflix')
      .closest('tr');

    await user.click(
      within(paymentRow).getByRole('button', {
        name: 'Delete Netflix'
      })
    );

    expect(setPayments).toHaveBeenCalled();

    const updater = setPayments.mock.calls[0][0];
    const updated = updater(samplePayments);

    expect(updated).toHaveLength(2);
    expect(updated.some((payment) => payment.title === 'Netflix')).toBe(false);

    vi.restoreAllMocks();
  });

  test('rejects an invalid payment amount', async () => {
    const user = userEvent.setup();
    const setPayments = renderRecurring([]);

    await user.click(
      screen.getByRole('button', { name: 'Add Payment' })
    );

    await user.type(
      screen.getByPlaceholderText('e.g. Monthly Internet Bill'),
      'Invalid Payment'
    );

    await user.type(
      screen.getByPlaceholderText('e.g. 999'),
      '-100'
    );

    const paymentForm = screen
      .getByPlaceholderText('e.g. Monthly Internet Bill')
      .closest('form');

    // Submit directly to test the component's custom validation.
    fireEvent.submit(paymentForm);

    expect(
      screen.getByText('Please enter valid payment details.')
    ).toBeInTheDocument();

    expect(setPayments).not.toHaveBeenCalled();
  });
});
