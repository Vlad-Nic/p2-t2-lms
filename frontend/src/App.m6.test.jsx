import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App.jsx';
import {
  createMockAuthApi,
  MOCK_PASSWORD,
} from './features/identity/mocks/authMock.js';
import {
  saveSession,
  clearSession,
} from './features/identity/services/session.js';

beforeEach(() => clearSession());
afterEach(() => clearSession());

function renderSignedInUser(roles) {
  saveSession({
    accessToken: 'test-token',
    user: {
      id: 99,
      firstName: 'Casey',
      roles,
    },
  });

  return render(<App authApi={createMockAuthApi()} />);
}

function expectNoDashboardMetrics() {
  expect(
    screen.queryByRole('heading', { name: 'Admin dashboard' }),
  ).not.toBeInTheDocument();

  for (const label of ['Users', 'Courses', 'Enrolments', 'Completions']) {
    expect(
      screen.queryByRole('region', { name: label }),
    ).not.toBeInTheDocument();
  }
}

describe('M6 app integration', () => {
  it('keeps dashboard metrics and notifications hidden before login', () => {
    render(<App authApi={createMockAuthApi()} />);

    expect(
      screen.getByRole('heading', { name: 'Log in to LMS' }),
    ).toBeVisible();

    expectNoDashboardMetrics();

    expect(
      screen.queryByRole('button', { name: /^Notifications,/ }),
    ).not.toBeInTheDocument();
  });

  it('lets a signed-in user open notifications and mark one as read', async () => {
    const user = userEvent.setup();
    renderSignedInUser(['LEARNER']);

    await user.click(
      screen.getByRole('button', {
        name: 'Notifications, 2 unread',
      }),
    );

    await user.click(
      screen.getByRole('button', {
        name: 'Mark Enrolment confirmed as read',
      }),
    );

    expect(
      screen.getByRole('button', {
        name: 'Notifications, 1 unread',
      }),
    ).toHaveTextContent('1');

    expect(
      screen.queryByRole('button', {
        name: 'Mark Enrolment confirmed as read',
      }),
    ).not.toBeInTheDocument();
  });

  it('shows the four dashboard totals after an administrator logs in', async () => {
    const user = userEvent.setup();
    render(<App authApi={createMockAuthApi()} />);

    await user.type(
      screen.getByLabelText('Email'),
      'admin1@lms.dev',
    );
    await user.type(
      screen.getByLabelText('Password'),
      MOCK_PASSWORD,
    );
    await user.click(
      screen.getByRole('button', { name: 'Log in' }),
    );

    expect(
      await screen.findByRole('heading', {
        name: 'Admin dashboard',
      }),
    ).toBeVisible();

    const expectedMetrics = [
      ['Users', '120'],
      ['Courses', '18'],
      ['Enrolments', '240'],
      ['Completions', '86'],
    ];

    for (const [label, value] of expectedMetrics) {
      const card = screen.getByRole('region', { name: label });
      expect(within(card).getByText(value)).toBeVisible();
    }
  });

  it.each([
    ['a learner', ['LEARNER']],
    ['a trainer', ['TRAINER']],
    ['a user with no assigned roles', []],
    ['a user with missing roles', undefined],
    ['a user with malformed roles', 'ADMIN'],
  ])('hides administrator metrics from %s', (_name, roles) => {
    renderSignedInUser(roles);

    expect(
      screen.getByRole('heading', { name: 'Welcome, Casey' }),
    ).toBeVisible();

    expectNoDashboardMetrics();
  });
});
