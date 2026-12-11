import i18next from "i18next";
import de from "../locales/de.json" with { type: "json" };
import en from "../locales/en.json" with { type: "json" };
import es from "../locales/es.json" with { type: "json" };
import fr from "../locales/fr.json" with { type: "json" };
import ja from "../locales/ja.json" with { type: "json" };
import ko from "../locales/ko.json" with { type: "json" };
import zhCN from "../locales/zh-CN.json" with { type: "json" };

export const LOCALES = Object.freeze({ en, ko, "zh-CN": zhCN, ja, es, de, fr });
export const LANGUAGES = Object.freeze(Object.keys(LOCALES));
export const DEFAULT_LANGUAGE = "en";

const i18n = i18next.createInstance();
await i18n.init({
  resources: Object.fromEntries(LANGUAGES.map((language) => [language, { translation: LOCALES[language] }])),
  lng: DEFAULT_LANGUAGE,
  fallbackLng: false,
  initAsync: false,
  interpolation: { escapeValue: false },
});

export const translator = (language) => i18n.getFixedT(language);

export const hasMessage = (key) => typeof key.split(".").reduce((node, part) => node?.[part], LOCALES[DEFAULT_LANGUAGE]) === "string";
