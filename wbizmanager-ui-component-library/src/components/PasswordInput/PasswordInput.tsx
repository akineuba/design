import { useState } from 'react';
import { EyeIcon, EyeOffIcon, LockIcon } from '../../icons';
import { Input, type InputProps } from '../Input/Input';

export interface PasswordInputProps extends Omit<InputProps, 'type' | 'prefix' | 'suffix'> {
  /** Shows a strength bar and the rule under the field (new passwords only). */
  showStrength?: boolean;
}

const score = (p: string) => [p.length >= 8, /[A-Z]/.test(p) && /[a-z]/.test(p), /\d/.test(p), /[^A-Za-z0-9]/.test(p)].filter(Boolean).length;
const labels = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'];
const tints = ['bg-line', 'bg-rose-fill', 'bg-amber-fill', 'bg-sky-fill', 'bg-green-fill'];

/** Passwords and PINs with show / hide. Sign-in, user setup and API keys. */
export function PasswordInput({ showStrength, hint, value, ...rest }: PasswordInputProps) {
  const [show, setShow] = useState(false);
  const s = typeof value === 'string' ? score(value) : 0;
  return (
    <div className="flex flex-col gap-1.5">
      <Input
        {...rest}
        value={value}
        type={show ? 'text' : 'password'}
        prefix={<LockIcon />}
        hint={showStrength ? undefined : hint}
        suffix={
          <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? 'Hide password' : 'Show password'} className="flex size-icon text-fg-muted hover:text-fg">
            {show ? <EyeOffIcon /> : <EyeIcon />}
          </button>
        }
      />
      {showStrength && (
        <div className="flex items-center gap-2">
          <div className="flex flex-1 gap-1">{[1, 2, 3, 4].map((i) => <span key={i} className={`h-1 flex-1 rounded-full ${i <= s ? tints[s] : 'bg-line-subtle'}`} />)}</div>
          <span className="shrink-0 text-right text-caption text-fg-muted">{typeof value === 'string' && value ? labels[s] : '8+ characters, mixed case, a number'}</span>
        </div>
      )}
    </div>
  );
}
