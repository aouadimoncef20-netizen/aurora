import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppProvider } from '../../context/AppContext';
import BottomNav from '../../components/BottomNav';

// Mock i18n
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key) => {
      const map = {
        'navigation.home': 'Home',
        'navigation.explore': 'Explore',
        'navigation.library': 'Library',
        'navigation.profile': 'Profile',
        'accessibility.main_nav': 'Main navigation',
      };
      return map[key] || key;
    },
  }),
}));

// Mock react-router-dom's Link to work in tests
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  Link: ({ children, to, ...props }) => <a href={to} {...props}>{children}</a>,
  NavLink: ({ children, to, ...props }) => <a href={to} {...props}>{children}</a>,
}));

const renderWithProviders = (ui) => render(
  <MemoryRouter initialEntries={['/']}>
    <AppProvider>{ui}</AppProvider>
  </MemoryRouter>
);

describe('BottomNav', () => {
  test('renders all four tabs', () => {
    renderWithProviders(<BottomNav />);
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('Explore')).toBeInTheDocument();
    expect(screen.getByText('Library')).toBeInTheDocument();
    expect(screen.getByText('Profile')).toBeInTheDocument();
  });
});
