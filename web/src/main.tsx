import "./styles.css";
import { useCallback, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { I18nextProvider, useTranslation } from "react-i18next";
import { api, errorText, type SettingsMeta } from "./api";
import { Shell, SCREENS, type Screen } from "./components/Shell";
import { Button, Notice, Spinner, ToastProvider } from "./components/ui";
import { applyLanguage, ui } from "./i18n";
import { useRoute } from "./router";
import { ThemeProvider } from "./theme";
import { AppProvider } from "./state";

const DEVICE_SCREENS: Screen[] = ["settings", "sessions", "push"];

function Boot() {
  const { t } = useTranslation();
  const route = useRoute();
  const [boot, setBoot] = useState<{ status: "loading" } | { status: "error"; error: string } | { status: "ready"; meta: SettingsMeta }>({ status: "loading" });
  const screen = SCREENS.includes(route.path[0] as Screen) ? (route.path[0] as Screen) : "settings";
  const deviceParam = route.params.get("device") || null;
  const [device, setDevice] = useState<string | null>(DEVICE_SCREENS.includes(screen) ? deviceParam : null);

  useEffect(() => {
    if (DEVICE_SCREENS.includes(screen)) setDevice(deviceParam);
  }, [screen, deviceParam]);

  const load = useCallback(async () => {
    setBoot({ status: "loading" });
    try {
      const meta = await api.get<SettingsMeta>("api/settings");
      await applyLanguage(meta.settings.language);
      setBoot({ status: "ready", meta });
    } catch (failure) {
      setBoot({ status: "error", error: errorText(failure) });
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    document.title = t("dash.title");
  }, [t, boot.status]);

  if (boot.status === "loading") {
    return (
      <div className="grid min-h-dvh place-items-center p-4">
        <Spinner label={t("dash.boot.loading")} />
      </div>
    );
  }
  if (boot.status === "error") {
    return (
      <div className="grid min-h-dvh place-items-center p-4">
        <Notice tone="critical" className="w-full max-w-md" action={<Button onClick={load}>{t("dash.common.retry")}</Button>}>
          {t("dash.boot.failed", { error: boot.error })}
        </Notice>
      </div>
    );
  }
  return (
    <AppProvider initial={boot.meta} device={device}>
      <Shell screen={screen} device={device} />
    </AppProvider>
  );
}

createRoot(document.getElementById("root") as HTMLElement).render(
  <I18nextProvider i18n={ui}>
    <ThemeProvider>
      <ToastProvider>
        <Boot />
      </ToastProvider>
    </ThemeProvider>
  </I18nextProvider>,
);
