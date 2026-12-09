/**
 * Final release label in the page footers (issue #81). The footers said "Release v1.1" on the
 * v3.0-rc1 build (seen in the FeedbackLoop UAT screenshots, #84); the final release is v3.0.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { CUSTOMER, OPERATOR, jsonResponse, mockApi, renderApp } from './testUtils';

const LABEL = 'QMS · Release v3.0';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Release label in the footer', () => {
  it('login page shows the v3.0 release label', async () => {
    mockApi({});
    renderApp('/login');
    expect(await screen.findByText(LABEL)).toBeInTheDocument();
    expect(screen.queryByText(/Release v1\.1/)).not.toBeInTheDocument();
  });

  it('customer layout shows the v3.0 release label', async () => {
    mockApi({ 'GET /api/auth/me': () => jsonResponse(200, { data: { user: CUSTOMER } }) });
    renderApp('/customer');
    expect(await screen.findByText(LABEL)).toBeInTheDocument();
    expect(screen.queryByText(/Release v1\.1/)).not.toBeInTheDocument();
  });

  it('operator layout shows the v3.0 release label', async () => {
    mockApi({ 'GET /api/auth/me': () => jsonResponse(200, { data: { user: OPERATOR } }) });
    renderApp('/operator');
    expect(await screen.findByText(LABEL)).toBeInTheDocument();
    expect(screen.queryByText(/Release v1\.1/)).not.toBeInTheDocument();
  });
});
