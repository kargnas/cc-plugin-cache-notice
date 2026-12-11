import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { cn, FIELD } from "./ui";

type CommitResult = { ok: true } | { ok: false; error: string };

function useCommittedText(value: string, commit: (text: string) => CommitResult, onValidity: (invalid: boolean) => void) {
  const [text, setText] = useState(value);
  const [error, setError] = useState<string | null>(null);
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    if (focused) return;
    setText(value);
    setError(null);
    onValidity(false);
  }, [value]);
  const finish = () => {
    setFocused(false);
    const result = commit(text);
    setError(result.ok ? null : result.error);
    onValidity(!result.ok);
  };
  return { text, setText, error, finish, focus: () => setFocused(true) };
}

export function NumberField({ id, value, min, max, suffix, onCommit, onValidity, disabled }: { id: string; value: number; min: number; max: number; suffix?: string; onCommit: (value: number) => void; onValidity: (invalid: boolean) => void; disabled?: boolean }) {
  const { t } = useTranslation();
  const field = useCommittedText(
    String(value),
    (text) => {
      const parsed = Number(text.trim().replaceAll(",", ""));
      if (text.trim() === "" || !Number.isInteger(parsed) || parsed < min || parsed > max) return { ok: false, error: t("dash.field.integer", { min: min.toLocaleString(), max: max.toLocaleString() }) };
      if (parsed !== value) onCommit(parsed);
      return { ok: true };
    },
    onValidity,
  );
  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex items-center gap-1.5">
        <input
          id={id}
          type="text"
          inputMode="numeric"
          value={field.text}
          disabled={disabled}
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

export function LinesField({ id, value, maxLines, maxLength, onCommit, onValidity, placeholder, disabled }: { id: string; value: string[]; maxLines: number; maxLength: number; onCommit: (value: string[]) => void; onValidity: (invalid: boolean) => void; placeholder?: string; disabled?: boolean }) {
  const { t } = useTranslation();
  const field = useCommittedText(
    value.join("\n"),
    (text) => {
      const lines = [...new Set(text.split("\n").map((line) => line.trim()).filter(Boolean))];
      if (lines.length > maxLines || lines.some((line) => line.length > maxLength)) return { ok: false, error: t("dash.field.lines", { lines: maxLines, length: maxLength }) };
      if (lines.join("\n") !== value.join("\n")) onCommit(lines);
      return { ok: true };
    },
    onValidity,
  );
  return (
    <div className="flex flex-col gap-1">
      <textarea
        id={id}
        rows={3}
        value={field.text}
        disabled={disabled}
        placeholder={placeholder}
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
  onValidity,
  placeholder,
  disabled,
  className,
}: {
  id: string;
  value: string;
  onCommit: (value: string) => void;
  validate?: (text: string) => string | null;
  onValidity: (invalid: boolean) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}) {
  const field = useCommittedText(
    value,
    (text) => {
      const trimmed = text.trim();
      const error = validate?.(trimmed) ?? null;
      if (error) return { ok: false, error };
      if (trimmed !== value) onCommit(trimmed);
      return { ok: true };
    },
    onValidity,
  );
  return (
    <div className={cn("flex min-w-0 flex-col gap-1", className)}>
      <input
        id={id}
        type="text"
        value={field.text}
        disabled={disabled}
        placeholder={placeholder}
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
