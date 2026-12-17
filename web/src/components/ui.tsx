import { Check, ChevronsUpDown, CircleAlert, Info, LoaderCircle, TriangleAlert } from "lucide-react";
import { createContext, Fragment, useCallback, useContext, useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type KeyboardEvent, type ReactNode } from "react";
import { useTranslation } from "react-i18next";

export const cn = (...classes: (string | false | null | undefined)[]) => classes.filter(Boolean).join(" ");

const FOCUS = "outline-hidden focus-visible:ring-[3px] focus-visible:ring-ring/50";

let selectionAtPress = "";
document.addEventListener("pointerdown", () => (selectionAtPress = window.getSelection()?.toString() ?? ""), true);

export function endsTextSelection(element: Element) {
  const selection = window.getSelection();
  return selection !== null && !selection.isCollapsed && selection.containsNode(element, true) && selection.toString() !== selectionAtPress;
}

const BUTTON_VARIANTS = {
  primary: "bg-primary text-primary-foreground hover:bg-primary/90 active:bg-primary/90",
  secondary: "bg-secondary text-secondary-foreground hover:bg-foreground/7 active:bg-foreground/7",
  outline: "border border-input bg-card hover:bg-accent active:bg-accent",
  ghost: "text-foreground hover:bg-accent active:bg-accent",
  destructive: "bg-destructive text-white hover:bg-destructive/90 active:bg-destructive/90",
};

const BUTTON_SIZES = {
  md: "h-8 px-3 any-pointer-coarse:h-10 any-pointer-coarse:px-4",
  sm: "h-7 px-2.5 any-pointer-coarse:h-9 any-pointer-coarse:px-3",
  icon: "size-7 any-pointer-coarse:size-9",
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof BUTTON_VARIANTS; size?: keyof typeof BUTTON_SIZES; loading?: boolean };

export const buttonClass = (variant: keyof typeof BUTTON_VARIANTS = "secondary", size: keyof typeof BUTTON_SIZES = "md", className?: string) =>
  cn("relative touch-hit inline-flex shrink-0 touch-manipulation items-center justify-center gap-1.5 rounded-md text-body font-medium whitespace-nowrap transition disabled:opacity-50 motion-safe:enabled:active:scale-[0.938] [&_svg]:size-4 [&_svg]:shrink-0", FOCUS, BUTTON_VARIANTS[variant], BUTTON_SIZES[size], className);

export function Button({ variant = "secondary", size = "md", loading = false, disabled, className, children, type = "button", ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClass(variant, size, className)}
      {...rest}
    >
      {loading && <Spinner />}
      {children}
    </button>
  );
}

export function useNow(active: boolean) {
  const [, setTick] = useState(0);
  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => setTick((tick) => tick + 1), 1_000);
    return () => window.clearInterval(timer);
  }, [active]);
  return Date.now();
}

export const clockText = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

export function Spinner({ label, className }: { label?: string; className?: string }) {
  return (
    <span role={label ? "status" : undefined} className={cn("inline-flex items-center gap-2 text-muted-foreground", className)}>
      <LoaderCircle aria-hidden className="size-4 animate-spin motion-reduce:animate-[spin_3s_linear_infinite]" />
      {label && <span>{label}</span>}
    </span>
  );
}

const BADGE_TONES = {
  neutral: "bg-muted text-muted-foreground",
  primary: "bg-primary/10 text-primary dark:bg-primary/14",
  warning: "bg-warning-surface text-warning",
  live: "bg-live/10 text-live",
  critical: "bg-destructive/10 text-destructive",
};

export function Badge({ tone = "neutral", children, className }: { tone?: keyof typeof BADGE_TONES; children: ReactNode; className?: string }) {
  return <span className={cn("inline-flex h-5 shrink-0 items-center rounded-md px-1.5 text-micro font-medium whitespace-nowrap", BADGE_TONES[tone], className)}>{children}</span>;
}

export function Card({ children, className, ...rest }: { children: ReactNode; className?: string } & React.HTMLAttributes<HTMLElement>) {
  return (
    <section className={cn("min-w-0 rounded-xl border bg-card text-card-foreground shadow-card dark:shadow-none", className)} {...rest}>
      {children}
    </section>
  );
}

export function CardHeader({ title, actions, id }: { title: ReactNode; actions?: ReactNode; id?: string }) {
  return (
    <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b px-4 py-2">
      <h2 id={id} className="text-title font-semibold text-balance">
        {title}
      </h2>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

const NOTICE_TONES = {
  info: { icon: Info, className: "bg-muted text-foreground", iconClass: "text-muted-foreground" },
  warning: { icon: TriangleAlert, className: "bg-warning-surface text-foreground", iconClass: "text-warning" },
  critical: { icon: CircleAlert, className: "bg-destructive/10 text-foreground", iconClass: "text-destructive" },
};

export function Notice({ tone = "info", children, action, className }: { tone?: keyof typeof NOTICE_TONES; children: ReactNode; action?: ReactNode; className?: string }) {
  const { icon: Icon, className: toneClass, iconClass } = NOTICE_TONES[tone];
  return (
    <div role={tone === "critical" ? "alert" : undefined} className={cn("flex min-w-0 items-start gap-2 rounded-lg p-3 text-body", toneClass, className)}>
      <Icon aria-hidden className={cn("mt-0.5 size-4 shrink-0", iconClass)} />
      <div className="min-w-0 flex-1 select-text">{children}</div>
      {action}
    </div>
  );
}

export const FIELD = cn("h-8 min-w-0 rounded-md border border-input bg-transparent px-2 text-body any-pointer-coarse:h-10 any-pointer-coarse:text-field aria-invalid:border-destructive aria-invalid:ring-destructive/20 disabled:opacity-50", FOCUS);

export function Switch({ id, checked, mixed = false, onChange, label, disabled }: { id?: string; checked: boolean; mixed?: boolean; onChange: (value: boolean) => void; label: string; disabled?: boolean }) {
  const on = checked && !mixed;
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={(event) => {
        event.stopPropagation();
        onChange(!on);
      }}
      className={cn("relative touch-hit inline-flex h-5 w-9 shrink-0 touch-manipulation items-center rounded-full p-0.5 transition-colors disabled:opacity-50 forced-colors:border", on ? "bg-primary" : "bg-input", FOCUS)}
    >
      <span aria-hidden className={cn("size-4 rounded-full bg-white shadow-card transition-transform motion-reduce:transition-none forced-colors:bg-[CanvasText]", on && "translate-x-4", mixed && "translate-x-2")} />
    </button>
  );
}

export function Checkbox({ checked, mixed = false, onChange, label, disabled }: { checked: boolean; mixed?: boolean; onChange: (value: boolean) => void; label: string; disabled?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = mixed;
  }, [mixed]);
  return (
    <label className={cn("flex min-h-7 min-w-0 items-center gap-2 text-body any-pointer-coarse:min-h-11", disabled && "opacity-50")}>
      <input ref={ref} type="checkbox" checked={checked && !mixed} disabled={disabled} onChange={(event) => onChange(event.target.checked)} className="size-4 shrink-0 accent-primary" />
      <span className="min-w-0">{label}</span>
    </label>
  );
}

export function Segmented<T extends string>({ value, options, onChange, label, disabled }: { value: T | null; options: { value: T; label: string }[]; onChange: (value: T) => void; label: string; disabled?: boolean }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const move = (event: KeyboardEvent, index: number) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (index + step + options.length) % options.length;
    onChange(options[next].value);
    refs.current[next]?.focus();
  };
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex max-w-full flex-wrap gap-0.5 rounded-lg bg-muted p-0.5">
      {options.map((option, index) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            ref={(element) => {
              refs.current[index] = element;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected || (value === null && index === 0) ? 0 : -1}
            disabled={disabled}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => move(event, index)}
            className={cn(
              "relative touch-hit h-7 touch-manipulation rounded-md px-2.5 text-body whitespace-nowrap transition disabled:opacity-50 any-pointer-coarse:h-9 any-pointer-coarse:px-3",
              selected ? "bg-card font-medium text-foreground shadow-card dark:bg-foreground/10 dark:shadow-none" : "text-muted-foreground hover:text-foreground motion-safe:enabled:active:scale-[0.938]",
              FOCUS,
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export type PopUpOption<T extends string> = { value: T; label: string; detail?: string; lang?: string; separatorBefore?: boolean };

const POPUP_LOOKS = {
  field: { trigger: "h-8 gap-1.5 bg-secondary pr-1.5 pl-2.5 text-body hover:bg-foreground/7 aria-expanded:bg-foreground/7 any-pointer-coarse:h-10", empty: "text-muted-foreground", chevron: "size-3.5 text-muted-foreground" },
  badge: { trigger: "h-5 gap-1 bg-warning-surface px-1.5 text-micro text-warning hover:bg-warning/20 aria-expanded:bg-warning/20", empty: "", chevron: "size-3" },
};

export function PopUpButton<T extends string>({
  id,
  value,
  placeholder,
  options,
  onChange,
  label,
  heading,
  icon,
  look = "field",
  disabled,
  className,
}: {
  id?: string;
  value: T | null;
  placeholder?: string;
  options: PopUpOption<T>[];
  onChange: (value: T) => void;
  label: string;
  heading?: string;
  icon?: ReactNode;
  look?: keyof typeof POPUP_LOOKS;
  disabled?: boolean;
  className?: string;
}) {
  const menuId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: "", at: 0 });
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const chosen = options.findIndex((option) => option.value === value);

  const place = () => {
    const button = trigger.current;
    const list = menu.current;
    if (!button || !list) return;
    const rect = button.getBoundingClientRect();
    list.style.minWidth = `${rect.width}px`;
    const below = rect.bottom + 4;
    const fitsBelow = below + list.offsetHeight <= window.innerHeight - 8;
    const top = fitsBelow ? below : Math.max(8, rect.top - 4 - list.offsetHeight);
    list.style.top = `${top + window.scrollY}px`;
    list.style.left = `${Math.max(8, Math.min(rect.left, window.innerWidth - list.offsetWidth - 8)) + window.scrollX}px`;
    list.style.transformOrigin = fitsBelow ? "top" : "bottom";
  };

  useEffect(() => {
    if (!open) return;
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [open]);
  const close = () => {
    menu.current?.hidePopover();
    trigger.current?.focus({ preventScroll: true });
  };
  const pick = (index: number) => {
    close();
    if (index !== chosen) onChange(options[index].value);
  };
  const menuKey = (event: KeyboardEvent<HTMLUListElement>) => {
    const last = options.length - 1;
    const target = ({ ArrowDown: Math.min(active + 1, last), ArrowUp: Math.max(active - 1, 0), Home: 0, End: last } as Record<string, number>)[event.key];
    if (target !== undefined) setActive(target);
    else if (event.key === "Enter" || event.key === " ") pick(active);
    else if (event.key === "Escape") close();
    else if (event.key === "Tab") {
      close();
      return;
    } else if (event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
      const now = Date.now();
      const text = (now - typed.current.at < 700 ? typed.current.text : "") + event.key.toLocaleLowerCase();
      typed.current = { text, at: now };
      const match = options.findIndex((option) => option.label.toLocaleLowerCase().startsWith(text));
      if (match !== -1) setActive(match);
    } else return;
    event.preventDefault();
  };

  return (
    <>
      <button
        ref={trigger}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={label}
        popoverTarget={menuId}
        disabled={disabled}
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => {
          if ((event.key === "ArrowDown" || event.key === "ArrowUp") && !open) {
            event.preventDefault();
            menu.current?.showPopover();
          }
        }}
        className={cn("relative touch-hit inline-flex max-w-full min-w-0 items-center rounded-md font-medium tabular-nums transition-colors disabled:opacity-50", POPUP_LOOKS[look].trigger, FOCUS, className)}
      >
        {icon}
        <span lang={options[chosen]?.lang} className={cn("min-w-0 flex-1 truncate text-start", chosen === -1 && POPUP_LOOKS[look].empty)}>
          {options[chosen]?.label ?? value ?? placeholder}
        </span>
        <ChevronsUpDown aria-hidden className={cn("shrink-0", POPUP_LOOKS[look].chevron)} />
      </button>
      <ul
        ref={menu}
        id={menuId}
        popover="auto"
        role="listbox"
        tabIndex={-1}
        aria-label={label}
        aria-activedescendant={open ? `${menuId}-${active}` : undefined}
        onBeforeToggle={(event) => {
          const opening = event.newState === "open";
          setOpen(opening);
          if (!opening) return;
          setActive(Math.max(0, chosen));
          requestAnimationFrame(() => {
            place();
            menu.current?.focus({ preventScroll: true });
          });
        }}
        onKeyDown={menuKey}
        onClick={(event) => event.stopPropagation()}
        className="absolute inset-auto m-0 max-h-[min(360px,70vh)] max-w-[min(20rem,calc(100vw-1rem))] overflow-y-auto rounded-xl border bg-popover p-1 text-popover-foreground shadow-menu outline-hidden motion-safe:animate-menu-in motion-reduce:animate-fade-in"
      >
        {heading && (
          <li role="presentation" aria-hidden className="px-2 pt-1 pb-1.5 text-micro font-semibold text-muted-foreground">
            {heading}
          </li>
        )}
        {options.map((option, index) => (
          <Fragment key={option.value}>
            {option.separatorBefore && <li role="separator" aria-hidden className="my-1 border-t" />}
            <li
              id={`${menuId}-${index}`}
              role="option"
              aria-selected={index === chosen}
              lang={option.lang}
              onPointerMove={() => setActive(index)}
              onClick={() => pick(index)}
              className={cn("flex items-center gap-6 rounded-md px-2 text-body", option.detail ? "py-1 any-pointer-coarse:py-2" : "h-7.5 any-pointer-coarse:h-11", index === active && "bg-primary/10 dark:bg-primary/14")}
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate">{option.label}</span>
                {option.detail && <span className="line-clamp-2 text-caption text-muted-foreground wrap-anywhere">{option.detail}</span>}
              </span>
              {chosen !== -1 && <Check aria-hidden className={cn("size-4 shrink-0 text-primary", index !== chosen && "invisible")} />}
            </li>
          </Fragment>
        ))}
      </ul>
    </>
  );
}

export function Dialog({ open, onClose, title, description, children, footer, alert = false }: { open: boolean; onClose: () => void; title: string; description?: ReactNode; children?: ReactNode; footer: ReactNode; alert?: boolean }) {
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
      role={alert ? "alertdialog" : undefined}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (!alert && event.target === ref.current) onClose();
      }}
      className="m-auto max-h-[80dvh] w-[min(28rem,calc(100%-2rem))] overflow-hidden rounded-xl border bg-popover p-0 text-popover-foreground shadow-card backdrop:bg-black/40 dark:shadow-none pointer-coarse:mb-0 pointer-coarse:w-full pointer-coarse:max-w-[480px] pointer-coarse:rounded-b-none"
    >
      {open && (
        <div className="flex max-h-[80dvh] flex-col">
          <div className="p-4 pb-0">
            <h2 className="text-title font-semibold text-balance">{title}</h2>
            {description && <div className="mt-1 text-body text-muted-foreground">{description}</div>}
          </div>
          {children && <div className="min-h-0 overflow-y-auto overscroll-y-contain px-4 pt-3">{children}</div>}
          <div className="flex flex-wrap justify-end gap-2 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">{footer}</div>
        </div>
      )}
    </dialog>
  );
}

type ToastAction = { label: string; run: () => void };
type ToastOptions = { tone?: "info" | "critical"; action?: ToastAction };
type Toast = { id: number; text: string; tone: "info" | "critical"; action?: ToastAction };
const ToastContext = createContext<(text: string, options?: ToastOptions) => void>(() => {});

const TOAST_LINK = cn("relative touch-hit -my-0.5 rounded px-1 text-caption underline-offset-2 hover:underline", FOCUS);

export function ToastProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const [toasts, setToasts] = useState<Toast[]>([]);
  const dismiss = useCallback((id: number) => setToasts((list) => list.filter((toast) => toast.id !== id)), []);
  const notify = useCallback(
    (text: string, { tone = "info", action }: ToastOptions = {}) => {
      const id = Date.now() + Math.random();
      setToasts((list) => [...list.slice(-2), { id, text, tone, action }]);
      window.setTimeout(() => dismiss(id), tone === "critical" || action ? 8000 : 4000);
    },
    [dismiss],
  );
  return (
    <ToastContext.Provider value={notify}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4 pb-[env(safe-area-inset-bottom)] max-md:pointer-coarse:bottom-20">
        {toasts.map((toast) => (
          <div key={toast.id} role={toast.tone === "critical" ? "alert" : "status"} className={cn("pointer-events-auto flex max-w-md items-start gap-2 rounded-lg border p-3 text-body shadow-card dark:shadow-none", toast.tone === "critical" ? "bg-card text-foreground" : "bg-foreground text-background")}>
            {toast.tone === "critical" && <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-destructive" />}
            <span className="min-w-0 flex-1 select-text">{toast.text}</span>
            {toast.action && (
              <button
                type="button"
                onClick={() => {
                  toast.action?.run();
                  dismiss(toast.id);
                }}
                className={cn(TOAST_LINK, "font-medium")}
              >
                {toast.action.label}
              </button>
            )}
            <button type="button" onClick={() => dismiss(toast.id)} className={TOAST_LINK}>
              {t("dash.common.dismiss")}
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
