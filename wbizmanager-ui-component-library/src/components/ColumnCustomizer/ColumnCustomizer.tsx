import { useState } from 'react';
import { ColumnsIcon } from '../../icons';
import { Popover } from '../Popover/Popover';
import { Button } from '../Button/Button';
import { Checkbox } from '../Checkbox/Checkbox';
import { Switch } from '../Switch/Switch';

export interface ColumnOption {
  key: string;
  label: string;
  /** Can't be hidden (the record name or number). */
  locked?: boolean;
}

export interface ColumnCustomizerProps {
  columns: ColumnOption[];
  /** Keys of the visible columns. */
  visible: string[];
  /** Extra report options ("Include inactive accounts", "Show zero balances"). */
  options?: { key: string; label: string }[];
  enabledOptions?: string[];
  onApply: (value: { visible: string[]; options: string[] }) => void;
  align?: 'start' | 'end';
  defaultOpen?: boolean;
}

/**
 * "Columns" in a TableToolbar: choose which columns show, plus report options. Changes are a
 * draft until Apply; at least one column stays visible.
 */
export function ColumnCustomizer({ columns, visible, options = [], enabledOptions = [], onApply, align = 'end', defaultOpen }: ColumnCustomizerProps) {
  const [draft, setDraft] = useState(visible);
  const [opts, setOpts] = useState(enabledOptions);
  const toggle = (list: string[], k: string) => (list.includes(k) ? list.filter((x) => x !== k) : [...list, k]);
  return (
    <Popover
      align={align}
      defaultOpen={defaultOpen}
      title="Columns"
      onOpenChange={(o) => { if (o) { setDraft(visible); setOpts(enabledOptions); } }}
      trigger={({ toggle: t, open }) => (
        <Button size="sm" variant="secondary" leadingIcon={<ColumnsIcon />} onClick={t} aria-expanded={open}>Columns</Button>
      )}
      footerStart={<span className="text-caption text-fg-muted">{draft.length} of {columns.length} shown</span>}
      footer={(close) => (
        <>
          <Button size="sm" variant="destructive" onClick={close}>Cancel</Button>
          <Button size="sm" onClick={() => { onApply({ visible: draft, options: opts }); close(); }}>Apply</Button>
        </>
      )}
    >
      <div className="flex max-h-list flex-col gap-2 overflow-y-auto">
        {columns.map((c) => (
          <Checkbox
            key={c.key}
            label={c.label}
            checked={draft.includes(c.key)}
            disabled={c.locked || (draft.length === 1 && draft.includes(c.key))}
            onChange={() => setDraft((d) => toggle(d, c.key))}
          />
        ))}
      </div>
      {options.length > 0 && (
        <div className="flex flex-col gap-2.5 border-t border-line-subtle pt-3">
          <p className="text-caption font-semibold uppercase tracking-wide text-fg-muted">Options</p>
          {options.map((o) => <Switch key={o.key} label={o.label} checked={opts.includes(o.key)} onChange={() => setOpts((d) => toggle(d, o.key))} />)}
        </div>
      )}
    </Popover>
  );
}
