import { useEffect, useRef, useState } from 'react'
import { cn } from '../../lib/utils'

// =============================================================================
// InlineEdit — primitives d'édition inline (number / select / date / toggle).
// Pattern commun :
//   - Mode display : élément cliquable affichant la valeur formatée.
//   - Mode édition : input contrôlé. Enter = save, Escape = cancel, Blur = save.
//   - Focus + sélection au mount du mode édition.
// Pas d'API derrière (localStorage synchrone) — l'optimistic est natif.
// =============================================================================

const TRIGGER_BASE =
  'cursor-pointer rounded-md outline-none focus-visible:ring-2 focus-visible:ring-[#1A2433] focus-visible:ring-offset-1 focus-visible:ring-offset-cream transition-colors hover:bg-white/60 -mx-1 px-1'

const INPUT_BASE =
  'w-full bg-white border border-teale-border-strong rounded-md px-2 py-1 outline-none focus:border-[#1A2433] font-display font-semibold tracking-[-0.01em] text-[#1A2433]'

// ─── Number (ARR : "1.5 M€" / "350 k€" / "1500000") ─────────────────────────

export interface InlineEditNumberProps {
  value: number | null | undefined
  onChange: (value: number | null) => void
  placeholder?: string
  /** Format d'affichage (par défaut formatArrCompact) */
  format: (value: number) => string
  /** Parser depuis le texte saisi. Renvoie null si invalide. */
  parse: (raw: string) => number | null
  /** Classes du conteneur display */
  displayClass?: string
  ariaLabel: string
}

export function InlineEditNumber({
  value, onChange, format, parse, placeholder = '—', displayClass, ariaLabel,
}: InlineEditNumberProps) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [editing])

  function startEdit() {
    setDraft(value != null ? format(value) : '')
    setEditing(true)
  }

  function commit() {
    const trimmed = draft.trim()
    const next = trimmed === '' ? null : parse(trimmed)
    if (trimmed === '' || next != null) {
      if (next !== (value ?? null)) onChange(next)
    }
    setEditing(false)
  }

  function cancel() {
    setEditing(false)
  }

  if (editing) {
    return (
      <input
        ref={inputRef}
        type="text"
        className={INPUT_BASE}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter')  { e.preventDefault(); commit() }
          if (e.key === 'Escape') { e.preventDefault(); cancel() }
        }}
        aria-label={ariaLabel}
      />
    )
  }

  return (
    <button
      type="button"
      onClick={startEdit}
      className={cn(TRIGGER_BASE, displayClass)}
      aria-label={ariaLabel}
    >
      {value != null ? format(value) : placeholder}
    </button>
  )
}

// ─── Select ─────────────────────────────────────────────────────────────────

export interface InlineEditSelectProps<T extends string> {
  value: T
  options: readonly T[]
  onChange: (value: T) => void
  /** Rendu de l'élément display (par ex. un pill custom) */
  renderDisplay: (value: T) => React.ReactNode
  ariaLabel: string
  optionLabel?: (value: T) => string
}

export function InlineEditSelect<T extends string>({
  value, options, onChange, renderDisplay, ariaLabel, optionLabel,
}: InlineEditSelectProps<T>) {
  const [editing, setEditing] = useState(false)
  const selectRef = useRef<HTMLSelectElement>(null)

  useEffect(() => {
    if (editing && selectRef.current) {
      selectRef.current.focus()
    }
  }, [editing])

  if (editing) {
    return (
      <select
        ref={selectRef}
        className="bg-white border border-teale-border-strong rounded-full px-3 py-1 text-[12px] font-semibold text-[#1A2433] outline-none focus:border-[#1A2433]"
        value={value}
        onChange={(e) => { onChange(e.target.value as T); setEditing(false) }}
        onBlur={() => setEditing(false)}
        onKeyDown={(e) => { if (e.key === 'Escape') setEditing(false) }}
        aria-label={ariaLabel}
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>{optionLabel ? optionLabel(opt) : opt}</option>
        ))}
      </select>
    )
  }

  return (
    <button
      type="button"
      onClick={() => setEditing(true)}
      className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#1A2433] focus-visible:ring-offset-1 focus-visible:ring-offset-cream"
      aria-label={ariaLabel}
    >
      {renderDisplay(value)}
    </button>
  )
}

// ─── Date (ISO YYYY-MM-DD) ──────────────────────────────────────────────────

export interface InlineEditDateProps {
  value: string                          // ISO YYYY-MM-DD
  onChange: (value: string) => void
  renderDisplay: () => React.ReactNode
  ariaLabel: string
  displayClass?: string
}

export function InlineEditDate({
  value, onChange, renderDisplay, ariaLabel, displayClass,
}: InlineEditDateProps) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => { setDraft(value) }, [value])

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus()
      // showPicker n'est pas dispo sur tous les navs, fallback: focus suffit
      try { inputRef.current.showPicker?.() } catch { /* ignore */ }
    }
  }, [editing])

  function commit() {
    if (draft && draft !== value) onChange(draft)
    setEditing(false)
  }

  function cancel() {
    setDraft(value)
    setEditing(false)
  }

  if (editing) {
    return (
      <input
        ref={inputRef}
        type="date"
        className={INPUT_BASE + ' text-[14px] font-sans font-medium'}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter')  { e.preventDefault(); commit() }
          if (e.key === 'Escape') { e.preventDefault(); cancel() }
        }}
        aria-label={ariaLabel}
      />
    )
  }

  return (
    <button
      type="button"
      onClick={() => setEditing(true)}
      className={cn(TRIGGER_BASE, displayClass)}
      aria-label={ariaLabel}
    >
      {renderDisplay()}
    </button>
  )
}

// ─── Toggle pill (modules) ──────────────────────────────────────────────────

export interface TogglePillProps {
  active: boolean
  onChange: (next: boolean) => void
  children: React.ReactNode
  ariaLabel: string
}

export function TogglePill({ active, onChange, children, ariaLabel }: TogglePillProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={active}
      aria-label={ariaLabel}
      onClick={() => onChange(!active)}
      className={cn(
        'module-pill cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#1A2433] focus-visible:ring-offset-1 focus-visible:ring-offset-cream',
        active ? 'on' : 'off'
      )}
    >
      {children}
    </button>
  )
}
