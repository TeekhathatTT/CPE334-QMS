/**
 * F-13 Product hardening: Login page 429 RATE_LIMITED UI handling (HARD-006).
 * Canonical STS: docs/sprints/sprint-3/tests.md §4 (HARD-006, AC-75).
 * UI contract: docs/sprints/sprint-3/ui-spec.md §4.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { mockApi, renderApp } from './testUtils';

afterEach(() => {
  vi.unstubAllGlobals();
});

function rateLimitedResponse(retryAfterSeconds: number): Response {
  return new Response(
    JSON.stringify({
      error: {
        code: 'RATE_LIMITED',
        message: 'Too many sign-in attempts. Try again later.',
        requestId: 'req-1',
      },
    }),
    {
      status: 429,
      headers: {
        'Content-Type': 'application/json',
        'Retry-After': String(retryAfterSeconds),
      },
    }
  );
}

async function submitLoginForm(email: string, password: string) {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText(/Email/), email);
  await user.type(screen.getByLabelText(/Password/), password);
  await user.click(screen.getByRole('button', { name: 'Sign in' }));
}

describe('F-13 HARD-006: LoginPage 429 RATE_LIMITED handling (AC-75, ui-spec §4)', () => {
  it.each([
    [61, 2, 'rounds up 61 seconds to 2 minutes'],
    [840, 14, 'converts exact 840 seconds to 14 minutes'],
    [900, 15, 'converts full 900-second window to 15 minutes'],
  ])(
    'Retry-After: %i (%s) shows the rounded-up minutes in role="alert" and keeps submit enabled',
    async (retryAfterSeconds, expectedMinutes) => {
      mockApi({
        'POST /api/auth/login': () => rateLimitedResponse(retryAfterSeconds),
      });

      renderApp('/login');
      await screen.findByRole('button', { name: 'Sign in' });

      await submitLoginForm('customer1@example.com', 'Password123!');

      const alert = await screen.findByRole('alert');
      expect(alert).toHaveTextContent(
        `Too many sign-in attempts. Try again in ${expectedMinutes} minutes.`
      );
      expect(screen.queryByText(/RATE_LIMITED/)).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Sign in' })).not.toBeDisabled();
      expect(screen.getByTestId('location')).toHaveTextContent('/login');
    }
  );
});
