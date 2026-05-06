import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { SettingsPage } from '@/app/pages/SettingsPage';

vi.mock('@/app/auth/AuthContext', () => ({
  useAuth: () => ({
    user: { role: 'SUPER_ADMIN' },
  }),
}));

vi.mock('@/app/lib/api', () => ({
  siteContentApi: {
    home: () =>
      Promise.resolve({
        content: {
          id: 1,
          heroTitle: 'Hero',
          heroHighlight: 'Highlight',
          heroDescription: 'Desc',
          heroPrimaryCtaText: 'Primary',
          heroSecondaryCtaText: 'Secondary',
          partnersTitle: 'Partners',
          partnersSubtitle: 'Subtitle',
          howItWorksTitle: 'How',
          howItWorksSubtitle: 'How subtitle',
          howItWorksCtaText: 'Start',
        },
        partners: [],
        howItWorksSteps: [],
      }),
  },
}));

describe('SettingsPage', () => {
  it('renders section title', () => {
    render(<SettingsPage />);
    expect(screen.getByText('الإعدادات')).toBeInTheDocument();
  });
});

