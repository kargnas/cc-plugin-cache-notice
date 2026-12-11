import i18next from "i18next";
import { initReactI18next } from "react-i18next";
import { DEFAULT_LANGUAGE, LANGUAGES, LOCALES } from "../../src/i18n.mjs";

export const ui = i18next.createInstance();

await ui.use(initReactI18next).init({
  resources: Object.fromEntries(LANGUAGES.map((language: string) => [language, { translation: LOCALES[language as keyof typeof LOCALES] }])),
  lng: DEFAULT_LANGUAGE,
  fallbackLng: false,
  interpolation: { escapeValue: false },
  returnNull: false,
});

export async function applyLanguage(language: string) {
  await ui.changeLanguage(language);
  document.documentElement.lang = language;
}
