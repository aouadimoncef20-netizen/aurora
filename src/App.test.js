import React from 'react';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';

// Mock i18n initialization (mock factory must be self-contained, jest hoists it)
jest.mock('./i18n/i18n', () => ({
  __esModule: true,
  default: { language: 'en', on: () => {}, off: () => {}, changeLanguage: () => {} },
}));
jest.mock('./i18n/i18nProvider', () => ({
  I18nProvider: ({ children }) => children,
  useDirection: () => 'ltr',
}));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key) => key,
    i18n: { language: 'en', changeLanguage: () => {}, on: () => {}, off: () => {} },
  }),
  I18nextProvider: ({ children }) => children,
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

jest.mock('./context/SupabaseContext', () => ({
  SupabaseProvider: ({ children }) => children,
  useSupabase: () => ({
    user: null, profile: null, loading: false, demoMode: true, isConfigured: false,
    signIn: () => {}, signUp: () => {}, signOut: () => {}, signInWithGoogle: () => {},
    getVideos: () => {}, getVideo: () => {}, getComments: () => {}, getReplies: () => {},
    addComment: () => {}, updateComment: () => {}, deleteComment: () => {}, likeComment: () => {},
    toggleLike: () => {}, toggleSave: () => {}, toggleSubscribe: () => {},
    addToHistory: () => {}, getHistory: () => [], getUserLikes: () => [], getUserSaves: () => [],
    getSubscribedChannels: () => [], isLiked: () => false, isSaved: () => false, isSubscribed: () => false,
    uploadVideo: () => {},
  }),
}));

test('renders without crashing', () => {
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>
  );
});
