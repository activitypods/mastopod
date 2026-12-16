import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import dayjs from 'dayjs';
import 'dayjs/locale/fr';
import relativeTime from 'dayjs/plugin/relativeTime';
import localizedFormat from 'dayjs/plugin/localizedFormat';
import type { I18nProvider } from '@refinedev/core';
import { englishMessages, frenchMessages, mergeMessages } from '@activitypods/refine-antd';

import { APP_LANG } from '../config/env';
import en from './locales/en.json';
import fr from './locales/fr.json';

dayjs.extend(relativeTime);
dayjs.extend(localizedFormat);

export const LOCALES = [
  { locale: 'en', name: 'English' },
  { locale: 'fr', name: 'Français' }
];

const STORAGE_KEY = 'mastopod.locale';

const isSupported = (locale?: string | null) => !!locale && LOCALES.some(l => l.locale === locale);

const initialLocale = () => {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (isSupported(saved)) return saved!;
  const browserLocale = navigator.language?.split(/[-_]/)[0];
  return isSupported(browserLocale) ? browserLocale : APP_LANG;
};

i18next.use(initReactI18next).init({
  resources: {
    en: { translation: mergeMessages(englishMessages, en) },
    fr: { translation: mergeMessages(frenchMessages, fr) }
  },
  lng: initialLocale(),
  fallbackLng: 'en',
  interpolation: { escapeValue: false }
});

dayjs.locale(i18next.language);
i18next.on('languageChanged', lang => dayjs.locale(lang));

export const i18nProvider: I18nProvider = {
  // Refine calls translate(key, options, defaultMessage) and translate(key, defaultMessage)
  translate: (key: string, options?: any, defaultMessage?: string) =>
    typeof options === 'string'
      ? (i18next.t(key, { defaultValue: options }) as string)
      : (i18next.t(key, { ...options, defaultValue: defaultMessage }) as string),
  changeLocale: (lang: string) => {
    localStorage.setItem(STORAGE_KEY, lang);
    return i18next.changeLanguage(lang);
  },
  getLocale: () => i18next.language
};

export default i18next;
