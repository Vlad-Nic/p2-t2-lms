import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from './App.jsx';
import { createMockAuthApi, MOCK_PASSWORD } from './features/identity/mocks/authMock.js';
import { saveSession, clearSession } from './features/identity/services/session.js';

beforeEach(() => clearSession());
afterEach(() => clearSession());

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App authApi={createMockAuthApi()} />
    </MemoryRouter>,
  );
}

function signIn(roles) {
  saveSession({ accessToken: 'test-token', user: { id: 99, firstName: 'Casey', roles } });
}

function expectNoDashboardMetrics() {
  expect(screen.queryByRole('heading', { name: 'Admin dashboard' })).not.toBeInTheDocument();
  for (const label of ['Users', 'Courses', 'Enrolments', 'Completions']) {
    expect(screen.queryByRole('region', { name: label })).not.toBeInTheDocument();
  }
}

describe('M6 integration with the routed app', () => {
  it('hides the bell and dashboard before login', () => {
    renderAt('/admin');
    expect(screen.getByRole('heading', { name: 'Log in to LMS' })).toBeVisible();
    expectNoDashboardMetrics();
    expect(screen.queryByRole('button', { name: /^Notifications,/ })).not.toBeInTheDocument();
  });

  it('lets a signed-in learner use the bell in the nav bar', async () => {
    const user = userEvent.setup();
    signIn(['LEARNER']);
    renderAt('/dashboard');

    await user.click(screen.getByRole('button', { name: 'Notifications, 2 unread' }));
    await user.click(screen.getByRole('button', { name: 'Mark Enrolment confirmed as read' }));

    expect(screen.getByRole('button', { name: 'Notifications, 1 unread' })).toHaveTextContent('1');
  });

  it('an administrator logs in, lands on /admin and sees the four totals', async () => {
    const user = userEvent.setup();
    renderAt('/login');

    await user.type(screen.getByLabelText('Email'), 'admin1@lms.dev');
    await user.type(screen.getByLabelText('Password'), MOCK_PASSWORD);
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByRole('heading', { name: 'Admin dashboard' })).toBeVisible();
    for (const [label, value] of [['Users', '120'], ['Courses', '18'], ['Enrolments', '240'], ['Completions', '86']]) {
      expect(within(screen.getByRole('region', { name: label })).getByText(value)).toBeVisible();
    }
  });

  it.each([
    ['a learner', ['LEARNER']],
    ['a trainer', ['TRAINER']],
    ['a user with no roles', []],
  ])('blocks %s from the admin dashboard (403)', (_name, roles) => {
    signIn(roles);
    renderAt('/admin');
    expect(screen.getByRole('heading', { name: '403 - Access denied' })).toBeVisible();
    expectNoDashboardMetrics();
  });
});
