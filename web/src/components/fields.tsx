import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { cn, FIELD } from "./ui";

export function useCommittedText(shown: string, commit: (text: string) => string | null) {
  const [text, setText] = useState(shown);
  const [error, setError] = useState<string | null>(null);
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    if (focused) return;
    setText(shown);
    setError(null);
  }, [shown]);
  const finish = () => {
    setFocused(false);
    setError(text === shown ? null : commit(text));
  };
  return { text, setText, error, finish, focus: () => setFocused(true) };
}

export function NumberField({ id, value, min, max, suffix, onCommit, disabled }: { id: string; value: number | null; min: number; max: number; suffix?: string; onCommit: (value: number) => void; disabled?: boolean }) {
  const { t } = useTranslation();
  const field = useCommittedText(value === null ? "" : String(value), (text) => {
    const parsed = Number(text.trim().replaceAll(",", ""));
    if (text.trim() === "" || !Number.isInteger(parsed) || parsed < min || parsed > max) return t("dash.field.integer", { min: min.toLocaleString(), max: max.toLocaleString() });
    if (parsed !== value) onCommit(parsed);
    return null;
  });
  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex items-center gap-1.5">
        <input
          id={id}
          type="text"
          inputMode="numeric"
          value={field.text}
          disabled={disabled}
          placeholder={value === null ? t("dash.settings.mixed") : undefined}
          aria-invalid={field.error ? true : undefined}
          aria-describedby={field.error ? `${id}-error` : undefined}
          onFocus={field.focus}
          onChange={(event) => field.setText(event.target.value)}
          onBlur={field.finish}
          onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()}
          className={cn(FIELD, "w-32 text-right font-mono tabular-nums")}
        />
        {suffix && <span className="text-body text-muted-foreground">{suffix}</span>}
      </div>
      {field.error && (
        <p id={`${id}-error`} role="alert" className="text-caption text-destructive">
          {field.error}
        </p>
      )}
    </div>
  );
}

export function LinesField({ id, value, maxLines, maxLength, onCommit, placeholder, disabled }: { id: string; value: string[] | null; maxLines: number; maxLength: number; onCommit: (value: string[]) => void; placeholder?: string; disabled?: boolean }) {
  const { t } = useTranslation();
  const field = useCommittedText(value === null ? "" : value.join("\n"), (text) => {
    const lines = [...new Set(text.split("\n").map((line) => line.trim()).filter(Boolean))];
    if (lines.length > maxLines || lines.some((line) => line.length > maxLength)) return t("dash.field.lines", { lines: maxLines, length: maxLength });
    if (value === null || lines.join("\n") !== value.join("\n")) onCommit(lines);
    return null;
  });
  return (
    <div className="flex flex-col gap-1">
      <textarea
        id={id}
        rows={3}
        value={field.text}
        disabled={disabled}
        placeholder={value === null ? t("dash.settings.mixed") : placeholder}
        spellCheck={false}
        aria-invalid={field.error ? true : undefined}
        aria-describedby={field.error ? `${id}-error` : undefined}
        onFocus={field.focus}
        onChange={(event) => field.setText(event.target.value)}
        onBlur={field.finish}
        className={cn(FIELD, "h-auto max-h-48 min-h-20 w-full py-1.5 font-mono any-pointer-coarse:h-auto")}
      />
      {field.error && (
        <p id={`${id}-error`} role="alert" className="text-caption text-destructive">
          {field.error}
        </p>
      )}
    </div>
  );
}

export function TextField({
  id,
  value,
  onCommit,
  validate,
  placeholder,
  disabled,
  className,
}: {
  id: string;
  value: string | null;
  onCommit: (value: string) => void;
  validate?: (text: string) => string | null;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}) {
  const { t } = useTranslation();
  const field = useCommittedText(value ?? "", (text) => {
    const trimmed = text.trim();
    const error = validate?.(trimmed) ?? null;
    if (error) return error;
    if (trimmed !== value) onCommit(trimmed);
    return null;
  });
  return (
    <div className={cn("flex min-w-0 flex-col gap-1", className)}>
      <input
        id={id}
        type="text"
        value={field.text}
        disabled={disabled}
        placeholder={value === null ? t("dash.settings.mixed") : placeholder}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        aria-invalid={field.error ? true : undefined}
        aria-describedby={field.error ? `${id}-error` : undefined}
        onFocus={field.focus}
        onChange={(event) => field.setText(event.target.value)}
        onBlur={field.finish}
        onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()}
        className={cn(FIELD, "w-full font-mono")}
      />
      {field.error && (
        <p id={`${id}-error`} role="alert" className="text-caption text-destructive">
          {field.error}
        </p>
      )}
    </div>
  );
}
