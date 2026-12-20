import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { AuthProvider } from './auth';
import NewQuery from './pages/NewQuery.jsx';

const categories = [
  { key: 'fraud', name: 'Fraud and Cheating', description: '' },
  { key: 'cybercrime', name: 'Cybercrime', description: '' },
  { key: 'harassment', name: 'Harassment', description: '' },
];

function mockApi(classifyResponse) {
  globalThis.fetch = vi.fn(async (url) => ({
    ok: true,
    json: async () => (String(url).endsWith('/categories') ? { categories } : classifyResponse),
  }));
}

function renderPage() {
  localStorage.setItem('lawflow.session', JSON.stringify({ token: 't', user: { name: 'A', role: 'client' } }));
  render(
    <MemoryRouter>
      <AuthProvider>
        <NewQuery />
      </AuthProvider>
    </MemoryRouter>
  );
}

async function describeAndDetect() {
  await waitFor(() => expect(screen.getByRole('option', { name: 'Cybercrime' })).toBeTruthy());
  fireEvent.change(screen.getByLabelText('Problem description'), { target: { value: 'fake instagram account' } });
  fireEvent.click(screen.getByText('Detect category with AI'));
}

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe('FYP-16 AI category detection on the New query page', () => {
  test('a confident suggestion is shown with its confidence and pre-selected', async () => {
    mockApi({ available: true, suggestion: { key: 'cybercrime', name: 'Cybercrime', confidence: 0.86 }, alternatives: [], message: '' });
    renderPage();
    await describeAndDetect();
    await waitFor(() => expect(screen.getByText('AI suggestion: Cybercrime')).toBeTruthy());
    expect(screen.getByText('86% confident')).toBeTruthy();
    expect(screen.getByLabelText('Legal category').value).toBe('cybercrime');
  });

  test('when the service is unavailable the user is told to choose manually', async () => {
    mockApi({ available: false, suggestion: null, alternatives: [], message: 'Automatic detection is not available right now. Please choose the category from the list.' });
    renderPage();
    await describeAndDetect();
    await waitFor(() => expect(screen.getByText(/not available right now/)).toBeTruthy());
    expect(screen.getByLabelText('Legal category').value).toBe('');
  });
});
