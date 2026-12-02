
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Goals from '../pages/Goals';

const sampleGoals = [
  {
    id: 1,
    name: 'Buy a Laptop',
    target: 50000,
    saved: 20000
  },
  {
    id: 2,
    name: 'Emergency Fund',
    target: 100000,
    saved: 40000
  }
];

function renderGoals(goals = sampleGoals) {
  const setGoals = vi.fn();

  render(
    <Goals
      goals={goals}
      setGoals={setGoals}
    />
  );

  return setGoals;
}

describe('Savings Goals Page', () => {
  test('displays all savings goals', () => {
    renderGoals();

    expect(screen.getByText('Buy a Laptop')).toBeInTheDocument();
    expect(screen.getByText('Emergency Fund')).toBeInTheDocument();
  });

  test('calculates total number of goals', () => {
    renderGoals();

    expect(screen.getByText('2')).toBeInTheDocument();
  });

  test('calculates total target amount', () => {
    renderGoals();

    expect(screen.getByText('₹1,50,000')).toBeInTheDocument();
  });

  test('calculates total saved amount', () => {
    renderGoals();

    expect(screen.getByText('₹60,000')).toBeInTheDocument();
  });

  test('displays correct savings progress', () => {
  renderGoals();

  const progressBar = screen.getByRole('progressbar', {
    name: 'Buy a Laptop progress'
  });

  expect(progressBar).toHaveAttribute('aria-valuenow', '40');

  const goalCard = screen
    .getByText('Buy a Laptop')
    .closest('.goal-card');

  expect(
    within(goalCard).getByText(/40\.0% completed/)
  ).toBeInTheDocument();
});

  test('shows empty message when no goals exist', () => {
    renderGoals([]);

    expect(
      screen.getByText(/No savings goals yet/i)
    ).toBeInTheDocument();
  });

  test('creates a new savings goal', async () => {
    const user = userEvent.setup();
    const setGoals = renderGoals();

    await user.click(
      screen.getByRole('button', { name: 'Add Goal' })
    );

    await user.type(
      screen.getByPlaceholderText('e.g. Buy a laptop'),
      'New Phone'
    );

    await user.type(
      screen.getByPlaceholderText('e.g. 50000'),
      '30000'
    );

    await user.type(
      screen.getByPlaceholderText('e.g. 10000'),
      '5000'
    );

    await user.click(
      screen.getByRole('button', { name: 'Create Goal' })
    );

    expect(setGoals).toHaveBeenCalled();

    const updater = setGoals.mock.calls[0][0];
    const updated = updater(sampleGoals);

    expect(updated).toHaveLength(3);
    expect(updated[2].name).toBe('New Phone');
    expect(updated[2].target).toBe(30000);
    expect(updated[2].saved).toBe(5000);
  });

  test('edits an existing savings goal', async () => {
    const user = userEvent.setup();
    const setGoals = renderGoals();

    const goalCard = screen
      .getByText('Buy a Laptop')
      .closest('.goal-card');

    await user.click(
      within(goalCard).getByRole('button', {
        name: 'Edit Buy a Laptop'
      })
    );

    const nameInput = screen.getByPlaceholderText('e.g. Buy a laptop');
    const targetInput = screen.getByPlaceholderText('e.g. 50000');
    const savedInput = screen.getByPlaceholderText('e.g. 10000');

    await user.clear(nameInput);
    await user.type(nameInput, 'New Laptop');

    await user.clear(targetInput);
    await user.type(targetInput, '60000');

    await user.clear(savedInput);
    await user.type(savedInput, '30000');

    await user.click(
      screen.getByRole('button', { name: 'Save Changes' })
    );

    expect(setGoals).toHaveBeenCalled();

    const updater = setGoals.mock.calls[0][0];
    const updated = updater(sampleGoals);

    expect(updated[0].name).toBe('New Laptop');
    expect(updated[0].target).toBe(60000);
    expect(updated[0].saved).toBe(30000);
  });

  test('deletes a savings goal after confirmation', async () => {
    const user = userEvent.setup();
    const setGoals = renderGoals();

    vi.spyOn(window, 'confirm').mockReturnValue(true);

    const goalCard = screen
      .getByText('Buy a Laptop')
      .closest('.goal-card');

    await user.click(
      within(goalCard).getByRole('button', {
        name: 'Delete Buy a Laptop'
      })
    );

    expect(setGoals).toHaveBeenCalled();

    const updater = setGoals.mock.calls[0][0];
    const updated = updater(sampleGoals);

    expect(updated).toHaveLength(1);
    expect(updated[0].name).toBe('Emergency Fund');

    vi.restoreAllMocks();
  });

  test('rejects a saved amount greater than the target', async () => {
    const user = userEvent.setup();
    const setGoals = renderGoals();

    await user.click(
      screen.getByRole('button', { name: 'Add Goal' })
    );

    await user.type(
      screen.getByPlaceholderText('e.g. Buy a laptop'),
      'Holiday'
    );

    await user.type(
      screen.getByPlaceholderText('e.g. 50000'),
      '10000'
    );

    await user.type(
      screen.getByPlaceholderText('e.g. 10000'),
      '15000'
    );

    await user.click(
      screen.getByRole('button', { name: 'Create Goal' })
    );

    expect(
      screen.getByText(
        'Target must be positive, and saved amount must be between zero and the target.'
      )
    ).toBeInTheDocument();

    expect(setGoals).not.toHaveBeenCalled();
  });
});
