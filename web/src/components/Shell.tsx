import { BellRing, ChartScatter, Menu, MonitorSmartphone, Settings2, X, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { href, useRoute, type Route } from "../router";
import { Devices } from "../screens/Devices";
import { PushFormat } from "../screens/PushFormat";
import { Report } from "../screens/Report";
import { SettingsScreen, useChangedCount } from "../screens/Settings";
import { CATEGORIES, type Category } from "../screens/settings-defs";
import { useApp } from "../state";
import { cn } from "./ui";

export const SCREENS = ["settings", "push", "report", "devices"] as const;
export type Screen = (typeof SCREENS)[number];

const ICONS: Record<Screen, LucideIcon> = { settings: Settings2, push: BellRing, report: ChartScatter, devices: MonitorSmartphone };

function useLinks(device: string | null) {
  return SCREENS.map((screen) => ({ screen, href: href([screen], screen === "settings" || screen === "push" ? { device } : {}), Icon: ICONS[screen] }));
}

const NAV_ITEM = "flex cursor-default items-center gap-2 rounded-md px-2 text-body outline-hidden transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 any-pointer-coarse:h-11";
const NAV_CURRENT = "bg-primary/10 font-medium text-foreground dark:bg-primary/14";
const NAV_OTHER = "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground";

function openCategory(route: Route, rootOpensFirst: boolean): Category | null {
  const segment = route.path[1];
  if (CATEGORIES.includes(segment as Category)) return segment as Category;
  return segment === undefined && !route.params.get("q") && rootOpensFirst ? CATEGORIES[0] : null;
}

function SettingsTree({ device, active, onNavigate }: { device: string | null; active: Category | null; onNavigate?: () => void }) {
  const { t } = useTranslation();
  const changedIn = useChangedCount();
  return (
    <ul className="mt-0.5 flex flex-col gap-0.5 pl-6">
      {CATEGORIES.map((category) => {
        const count = changedIn?.(category) ?? 0;
        return (
          <li key={category}>
            <a
              href={href(["settings", category], { device })}
              onClick={onNavigate}
              aria-current={category === active ? "page" : undefined}
              className={cn(NAV_ITEM, "h-7", category === active ? NAV_CURRENT : NAV_OTHER)}
            >
              <span className="min-w-0 flex-1 truncate">{t(`dash.settings.category.${category}`)}</span>
              {count > 0 && (
                <span aria-label={t("dash.settings.changedCount", { count })} className="font-mono text-micro text-muted-foreground">
                  {count}
                </span>
              )}
            </a>
          </li>
        );
      })}
    </ul>
  );
}

function NavList({ screen, device, onNavigate, rootOpensFirst }: { screen: Screen; device: string | null; onNavigate?: () => void; rootOpensFirst: boolean }) {
  const { t } = useTranslation();
  const { workspace } = useApp();
  const route = useRoute();
  const category = screen === "settings" ? openCategory(route, rootOpensFirst) : null;
  return (
    <ul className="flex flex-col gap-0.5">
      {useLinks(device).map(({ screen: target, href: link, Icon }) => {
        const unsaved = workspace.dirty > 0 && (target === "settings" || target === "push");
        const expanded = target === "settings" && screen === "settings";
        const current = target === screen && !(expanded && category);
        return (
          <li key={target}>
            <a
              href={link}
              onClick={onNavigate}
              aria-current={current ? "page" : undefined}
              aria-expanded={target === "settings" ? expanded : undefined}
              className={cn(NAV_ITEM, "h-8", current ? NAV_CURRENT : expanded ? "font-medium text-foreground hover:bg-sidebar-accent" : NAV_OTHER)}
            >
              <Icon aria-hidden className="size-4 shrink-0" />
              <span className="min-w-0 flex-1">{t(`dash.nav.${target}`)}</span>
              {unsaved && <span aria-label={t("dash.save.unsavedMark")} className="size-1.5 rounded-full bg-warning forced-colors:bg-[CanvasText]" />}
            </a>
            {expanded && <SettingsTree device={device} active={category} onNavigate={onNavigate} />}
          </li>
        );
      })}
    </ul>
  );
}

function Brand({ version }: { version: string | null }) {
  return (
    <div className="flex h-12 shrink-0 items-center gap-2 px-4">
      <span className="text-title font-semibold">cache-notice</span>
      {version && <span className="font-mono text-micro text-muted-foreground select-text">{version}</span>}
    </div>
  );
}

function NavSheet({ open, onClose, screen, device, version }: { open: boolean; onClose: () => void; screen: Screen; device: string | null; version: string | null }) {
  const { t } = useTranslation();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      aria-label={t("dash.nav.label")}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => event.target === ref.current && onClose()}
      className="m-0 h-dvh max-h-dvh w-64 max-w-[80%] border-r bg-sidebar p-0 text-sidebar-foreground backdrop:bg-black/40"
    >
      <div className="flex h-12 items-center justify-between pr-2">
        <Brand version={version} />
        <button type="button" onClick={onClose} aria-label={t("dash.common.close")} className="relative touch-hit grid size-7 place-items-center rounded-md outline-hidden hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50">
          <X aria-hidden className="size-4" />
        </button>
      </div>
      <nav className="px-2">
        <NavList screen={screen} device={device} onNavigate={onClose} rootOpensFirst={false} />
      </nav>
    </dialog>
  );
}

export function Shell({ screen, device }: { screen: Screen; device: string | null }) {
  const { t } = useTranslation();
  const { fleet } = useApp();
  const route = useRoute();
  const [menuOpen, setMenuOpen] = useState(false);
  const version = fleet.fleet?.devices.find((entry) => entry.self)?.version ?? null;
  const links = useLinks(device);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [screen]);

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[14rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh flex-col border-r bg-sidebar text-sidebar-foreground md:flex">
        <Brand version={version} />
        <nav aria-label={t("dash.nav.label")} className="px-2">
          <NavList screen={screen} device={device} rootOpensFirst />
        </nav>
      </aside>
      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-12 items-center gap-2 border-b bg-background px-4 md:hidden">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label={t("dash.nav.open")}
            className="relative touch-hit -ml-1 grid size-7 place-items-center rounded-md outline-hidden hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 pointer-coarse:hidden"
          >
            <Menu aria-hidden className="size-4" />
          </button>
          <span className="text-title font-semibold">cache-notice</span>
          {version && <span className="font-mono text-micro text-muted-foreground select-text">{version}</span>}
        </header>
        <main className="mx-auto w-full max-w-6xl min-w-0 flex-1 px-4 pt-4 max-md:pointer-coarse:pb-20">
          {screen === "settings" && <SettingsScreen route={route} device={device} />}
          {screen === "push" && <PushFormat device={device} />}
          {screen === "report" && <Report route={route} />}
          {screen === "devices" && <Devices />}
        </main>
      </div>
      <NavSheet open={menuOpen} onClose={() => setMenuOpen(false)} screen={screen} device={device} version={version} />
      <nav aria-label={t("dash.nav.label")} className="fixed inset-x-0 bottom-0 z-30 hidden border-t bg-card px-[max(0.5rem,env(safe-area-inset-left))] pb-[env(safe-area-inset-bottom)] max-md:pointer-coarse:flex">
        {links.map(({ screen: target, href: link, Icon }) => (
          <a
            key={target}
            href={link}
            aria-current={target === screen ? "page" : undefined}
            className={cn("flex h-14 min-w-0 flex-1 cursor-default flex-col items-center justify-center gap-0.5 text-micro outline-hidden focus-visible:ring-[3px] focus-visible:ring-ring/50", target === screen ? "font-medium text-primary" : "text-muted-foreground")}
          >
            <Icon aria-hidden className="size-5" />
            <span className="max-w-full truncate">{t(`dash.tab.${target}`)}</span>
          </a>
        ))}
      </nav>
    </div>
  );
}
