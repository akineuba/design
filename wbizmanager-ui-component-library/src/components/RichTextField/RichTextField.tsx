import { useId, useRef, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { BoldIcon, ItalicIcon, LinkIcon, ListIcon, ListOrderedIcon, UnderlineIcon } from '../../icons';
import { Field } from '../Field/Field';

export interface RichTextFieldProps {
  /** HTML. Uncontrolled after the first render; read changes through onChange. */
  defaultValue?: string;
  onChange?: (html: string) => void;
  label?: ReactNode;
  placeholder?: string;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  disabled?: boolean;
  /** Minimum height in rows of text. */
  rows?: number;
  className?: string;
}

const tools = [
  { cmd: 'bold', label: 'Bold', icon: <BoldIcon /> },
  { cmd: 'italic', label: 'Italic', icon: <ItalicIcon /> },
  { cmd: 'underline', label: 'Underline', icon: <UnderlineIcon /> },
  { cmd: 'insertUnorderedList', label: 'Bulleted list', icon: <ListIcon /> },
  { cmd: 'insertOrderedList', label: 'Numbered list', icon: <ListOrderedIcon /> },
  { cmd: 'createLink', label: 'Link', icon: <LinkIcon /> },
];

/**
 * Formatted text that customers or employees read: invoice terms and notes, job descriptions,
 * policy text, email templates. Plain internal notes use Textarea.
 */
export function RichTextField({ defaultValue = '', onChange, label, placeholder, hint, error, required, disabled, rows = 4, className }: RichTextFieldProps) {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  const run = (cmd: string) => {
    ref.current?.focus();
    const arg = cmd === 'createLink' ? window.prompt('Link address') ?? undefined : undefined;
    if (cmd === 'createLink' && !arg) return;
    document.execCommand(cmd, false, arg);
    onChange?.(ref.current?.innerHTML ?? '');
  };
  return (
    <Field label={label} hint={hint} error={error} required={required} htmlFor={id} className={className}>
      <div className={cx('rounded-lg border bg-surface transition-colors', error ? 'border-danger focus-within:shadow-focus-danger' : 'border-line hover:border-line-strong focus-within:border-brand focus-within:shadow-focus', disabled && 'pointer-events-none bg-surface-page')}>
        <div role="toolbar" aria-label="Formatting" className="flex items-center gap-0.5 border-b border-line-subtle px-1.5 py-1">
          {tools.map((t, i) => (
            <span key={t.cmd} className="flex items-center">
              {i === 3 && <span className="mx-1 h-4 w-px bg-line" />}
              <button type="button" title={t.label} aria-label={t.label} onMouseDown={(e) => e.preventDefault()} onClick={() => run(t.cmd)} className="flex size-control-xs items-center justify-center rounded-md text-fg-muted hover:bg-surface-panel hover:text-fg">
                <span className="size-icon-sm">{t.icon}</span>
              </button>
            </span>
          ))}
        </div>
        <div
          ref={ref}
          id={id}
          role="textbox"
          aria-multiline
          contentEditable={!disabled}
          suppressContentEditableWarning
          data-placeholder={placeholder}
          onInput={() => onChange?.(ref.current?.innerHTML ?? '')}
          dangerouslySetInnerHTML={{ __html: defaultValue }}
          style={{ minHeight: `calc(${rows} * 1.5em + 16px)` }}
          className="px-2.5 py-2 text-base text-fg outline-hidden empty:before:text-fg-faint empty:before:content-[attr(data-placeholder)] [&_a]:text-brand [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5"
        />
      </div>
    </Field>
  );
}
