import { createContext } from 'react';

export type Language = 'de' | 'en';

export interface LanguageContextValue {
  language: Language;
  changeLanguage: (lang: Language) => void;
}

export const LanguageContext = createContext<LanguageContextValue>({
  language: 'en',
  changeLanguage: () => {},
});
