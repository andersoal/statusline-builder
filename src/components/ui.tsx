import { useEffect, useState, type ReactNode } from 'react'
import { useLang } from '../lib/lang-context'

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

export function Button({
  children,
  onClick,
  variant = 'ghost',
  size = 'md',
  title,
  active,
  disabled,
}: {
  children: ReactNode
  onClick?: () => void
  variant?: 'ghost' | 'solid' | 'outline'
  size?: 'sm' | 'md'
  title?: string
  active?: boolean
  disabled?: boolean
}) {
  const base =
    'inline-flex items-center justify-center gap-1.5 rounded-lg font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed'
  const sizes = { sm: 'h-7 px-2 text-xs', md: 'h-9 px-3 text-sm' }
  const variants = {
    ghost: 'text-ink-400 hover:text-ink-50 hover:bg-ink-800',
    outline: 'border border-ink-700 text-ink-200 hover:border-ink-600 hover:bg-ink-850',
    solid: 'bg-brand text-ink-950 hover:bg-brand-soft',
  }
  return (
    <button
      type="button"
      title={title}
      disabled={disabled}
      onClick={onClick}
      className={cx(
        base,
        sizes[size],
        variants[variant],
        active && 'bg-ink-800 text-ink-50',
      )}
    >
      {children}
    </button>
  )
}

export function Panel({
  title,
  subtitle,
  right,
  children,
  className,
}: {
  title?: string
  subtitle?: string
  right?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section
      className={cx('rounded-xl border border-ink-800 bg-ink-900 flex flex-col min-h-0', className)}
    >
      {title && (
        <header className="flex items-center justify-between gap-3 px-4 py-3 border-b border-ink-800 shrink-0">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-ink-50 truncate">{title}</h2>
            {subtitle && <p className="text-xs text-ink-400 mt-0.5 truncate">{subtitle}</p>}
          </div>
          {right}
        </header>
      )}
      {children}
    </section>
  )
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string
  hint?: string
  children: ReactNode
}) {
  return (
    <label className="block">
      <span className="block text-xs font-medium text-ink-400 mb-1.5">{label}</span>
      {children}
      {hint && <span className="block text-[11px] text-ink-600 mt-1">{hint}</span>}
    </label>
  )
}

const inputCls =
  'w-full h-9 rounded-lg bg-ink-950 border border-ink-700 px-2.5 text-sm text-ink-50 outline-none focus:border-brand transition-colors'

export function TextInput({
  value,
  onChange,
  placeholder,
  mono,
}: {
  value: string
  onChange: (v: string) => void
  placeholder?: string
  mono?: boolean
}) {
  return (
    <input
      className={cx(inputCls, mono && 'font-mono')}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
    />
  )
}

export function Select<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T
  onChange: (v: T) => void
  options: { value: T; label: string }[]
}) {
  return (
    <select
      className={cx(inputCls, 'cursor-pointer')}
      value={value}
      onChange={(e) => onChange(e.target.value as T)}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value} className="bg-ink-900">
          {o.label}
        </option>
      ))}
    </select>
  )
}

export function Toggle({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  label: string
  hint?: string
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex w-full items-start gap-3 text-left group"
    >
      <span
        className={cx(
          'mt-0.5 h-5 w-9 shrink-0 rounded-full p-0.5 transition-colors',
          checked ? 'bg-brand' : 'bg-ink-700',
        )}
      >
        <span
          className={cx(
            'block h-4 w-4 rounded-full bg-ink-50 transition-transform',
            checked && 'translate-x-4',
          )}
        />
      </span>
      <span className="min-w-0">
        <span className="block text-sm text-ink-200 group-hover:text-ink-50">{label}</span>
        {hint && <span className="block text-[11px] text-ink-600">{hint}</span>}
      </span>
    </button>
  )
}

export function ColorInput({
  value,
  onChange,
  label,
}: {
  value: string
  onChange: (v: string) => void
  label: string
}) {
  return (
    <Field label={label}>
      <div className="flex gap-2">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-9 w-10 shrink-0 rounded-lg"
        />
        <input
          className={cx(inputCls, 'font-mono')}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
    </Field>
  )
}

export function CopyButton({
  text,
  label = 'Copy',
  variant = 'outline',
}: {
  text: string
  label?: string
  variant?: 'ghost' | 'solid' | 'outline'
}) {
  const { t } = useLang()
  const [done, setDone] = useState(false)
  useEffect(() => {
    if (!done) return
    const t = setTimeout(() => setDone(false), 1600)
    return () => clearTimeout(t)
  }, [done])
  return (
    <Button
      size="sm"
      variant={variant}
      onClick={() => {
        navigator.clipboard.writeText(text).then(
          () => setDone(true),
          () => setDone(false),
        )
      }}
    >
      {done ? t('app.copied') : label}
    </Button>
  )
}
