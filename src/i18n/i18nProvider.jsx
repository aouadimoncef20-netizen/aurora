import React, { useEffect, createContext, useContext } from 'react';
import { I18nextProvider } from 'react-i18next';
import i18n from './i18n';
import '../styles/rtl.css';

const DirectionContext = createContext('ltr');

export function I18nProvider({ children }) {
  const dir = i18n.language?.startsWith('ar') ? 'rtl' : 'ltr';

  useEffect(() => {
    const handleLanguageChanged = (lng) => {
      const direction = lng?.startsWith('ar') ? 'rtl' : 'ltr';
      document.documentElement.setAttribute('dir', direction);
      document.documentElement.setAttribute('lang', lng || 'en');
      if (direction === 'rtl') {
        document.documentElement.classList.add('rtl');
      } else {
        document.documentElement.classList.remove('rtl');
      }
    };

    // Set initial direction
    handleLanguageChanged(i18n.language);

    // Listen for language changes
    i18n.on('languageChanged', handleLanguageChanged);

    return () => {
      i18n.off('languageChanged', handleLanguageChanged);
    };
  }, []);

  return (
    <I18nextProvider i18n={i18n}>
      <DirectionContext.Provider value={dir}>
        {children}
      </DirectionContext.Provider>
    </I18nextProvider>
  );
}

export function useDirection() {
  return useContext(DirectionContext);
}

export default I18nProvider;
