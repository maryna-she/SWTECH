import { useContext } from 'react';
import { LanguageContext } from './languageContextCore';
export type { Language } from './languageContextCore';

const useLanguage = () => useContext(LanguageContext);

export default useLanguage;
