import { useEffect, useMemo, useState } from 'react'
import { Lock, Pencil, Trash2, StickyNote } from 'lucide-react'
import { parseISO, formatDistanceToNow } from 'date-fns'
import { fr } from 'date-fns/locale'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../ui/dialog'
import { Textarea } from '../../ui/textarea'
import { cn } from '../../../lib/utils'
import type { Note, Phase, Client } from '../../../types'

// =============================================================================
// NotesTab — TOUTES les notes sont privées (Phase 5)
// Aucune visibilité côté client. Style violet, lock indicator, tags.
// =============================================================================

const SUGGESTED_TAGS = [
  'QBR', 'Run', 'Onboarding', 'Kickoff', 'Renew',
  'Risque', 'Upsell', 'Sponsor', 'Blocage',
]

const CSM_AUTHOR = 'Sophie Lambert'

interface NotesTabProps {
  client: Client
  onAddNote: (note: Omit<Note, 'id'>) => void
  onDeleteNote: (noteId: string) => void
  onUpdateNote?: (noteId: string, patch: Partial<Note>) => void
}

export function NotesTab({ client, onAddNote, onDeleteNote, onUpdateNote }: NotesTabProps) {
  const [draft, setDraft] = useState('')
  const [draftTags, setDraftTags] = useState<string[]>([])
  const [tagFilter, setTagFilter] = useState<string | null>(null)
  const [editing, setEditing] = useState<Note | null>(null)

  const sorted = useMemo(
    () =>
      [...client.notes].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      ),
    [client.notes]
  )

  const allTags = useMemo(() => {
    const set = new Set<string>()
    client.notes.forEach((n) => n.tags?.forEach((t) => set.add(t)))
    return Array.from(set).sort()
  }, [client.notes])

  const filtered = useMemo(
    () => (tagFilter ? sorted.filter((n) => n.tags?.includes(tagFilter)) : sorted),
    [sorted, tagFilter]
  )

  function handleSave() {
    const trimmed = draft.trim()
    if (!trimmed) return
    onAddNote({
      contenu: trimmed,
      auteur: CSM_AUTHOR,
      date: new Date().toISOString().split('T')[0],
      phase: client.phaseActuelle,
      tags: draftTags.length ? draftTags : undefined,
    })
    setDraft('')
    setDraftTags([])
  }

  function toggleDraftTag(tag: string) {
    setDraftTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]))
  }

  return (
    <div className="space-y-4">
      {/* Bandeau privacy permanent */}
      <div
        className="flex items-start gap-2.5 p-3 rounded-xl border text-[12.5px] font-medium"
        style={{
          background: 'var(--private-bg)',
          borderColor: 'var(--private-border)',
          color: 'var(--private)',
        }}
      >
        <span
          className="w-[22px] h-[22px] rounded-md grid place-items-center text-white flex-shrink-0"
          style={{ background: 'var(--private)' }}
        >
          <Lock className="h-3 w-3" />
        </span>
        <div className="flex-1">
          <strong>Internes Teale uniquement.</strong> Ces notes ne sont jamais visibles côté
          client — utilise-les pour tes observations sensibles, négociations, signaux faibles.
        </div>
      </div>

      {/* Composer */}
      <div className="bg-white border border-teale-border rounded-teale p-4">
        <Textarea
          className="rounded-xl"
          rows={3}
          placeholder={`Note privée sur ${client.nom}…\n\nConseil : tagge tes observations sensibles (Risque, QBR, Sponsor…) pour les retrouver vite.`}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <div className="mt-3 flex items-center justify-between gap-3 flex-wrap">
          <TagPicker
            value={draftTags}
            onToggle={toggleDraftTag}
            available={SUGGESTED_TAGS}
          />
          <button
            type="button"
            className="teale-btn teale-btn-primary"
            disabled={!draft.trim()}
            onClick={handleSave}
          >
            Enregistrer
          </button>
        </div>
      </div>

      {/* Filtre tags */}
      {allTags.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[10px] uppercase tracking-[0.08em] text-ink-muted font-bold">
            Filtrer
          </span>
          <button
            type="button"
            onClick={() => setTagFilter(null)}
            className={cn(
              'px-2.5 py-0.5 rounded-full text-[11px] font-semibold transition-colors',
              tagFilter === null
                ? 'bg-[#1A2433] text-white'
                : 'bg-white border border-teale-border text-ink-soft hover:text-[#1A2433]'
            )}
          >
            Toutes ({sorted.length})
          </button>
          {allTags.map((tag) => {
            const count = sorted.filter((n) => n.tags?.includes(tag)).length
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setTagFilter(tag === tagFilter ? null : tag)}
                className={cn(
                  'px-2.5 py-0.5 rounded-full text-[11px] font-semibold transition-colors',
                  tagFilter === tag
                    ? 'bg-[var(--private)] text-white'
                    : 'bg-white border border-teale-border text-ink-soft hover:text-[#1A2433]'
                )}
              >
                {tag} <span className="opacity-60">({count})</span>
              </button>
            )
          })}
        </div>
      )}

      {/* Liste */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center py-10 text-center text-ink-muted">
          <StickyNote className="h-8 w-8 mb-2 opacity-40" />
          <p className="text-sm">
            {tagFilter ? `Aucune note avec le tag "${tagFilter}".` : 'Aucune note pour ce client.'}
          </p>
        </div>
      ) : (
        <div className="bg-white border border-teale-border rounded-teale divide-y divide-teale-border">
          {filtered.map((note) => (
            <PrivateNoteRow
              key={note.id}
              note={note}
              onEdit={onUpdateNote ? () => setEditing(note) : undefined}
              onDelete={() => {
                if (confirm('Supprimer cette note privée ?')) onDeleteNote(note.id)
              }}
            />
          ))}
        </div>
      )}

      {/* Edit modal */}
      {onUpdateNote && (
        <EditNoteDialog
          open={!!editing}
          note={editing}
          onClose={() => setEditing(null)}
          onSave={(patch) => {
            if (editing) onUpdateNote(editing.id, patch)
            setEditing(null)
          }}
        />
      )}
    </div>
  )
}

// =============================================================================
// Sous-composants
// =============================================================================

function PrivateNoteRow({
  note,
  onEdit,
  onDelete,
}: {
  note: Note
  onEdit?: () => void
  onDelete: () => void
}) {
  const initials = note.auteur
    .split(/\s+/)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('')
    .slice(0, 2)
  let timeAgo = ''
  try {
    timeAgo = formatDistanceToNow(parseISO(note.date), { locale: fr, addSuffix: true })
  } catch { /* ignore */ }

  return (
    <div className="group grid grid-cols-[auto_1fr_auto] gap-3 px-5 py-4 items-start hover:bg-cream transition-colors">
      <div
        className="w-8 h-8 rounded-full grid place-items-center text-[11px] font-bold text-white flex-shrink-0"
        style={{ background: 'var(--private)' }}
      >
        {initials}
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
          <span className="font-semibold text-[13px] text-[#1A2433]">{note.auteur}</span>
          <span className="text-[11.5px] text-ink-muted">{timeAgo}</span>
          <span
            className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider"
            style={{ background: 'var(--private-bg)', color: 'var(--private)' }}
          >
            Privée
          </span>
          {note.tags?.map((tag) => (
            <span
              key={tag}
              className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider"
              style={{ background: 'var(--private-bg)', color: 'var(--private)' }}
            >
              {tag}
            </span>
          ))}
          {note.updatedAt && (
            <span className="text-[10.5px] text-ink-muted italic">
              modifiée {(() => {
                try { return formatDistanceToNow(parseISO(note.updatedAt), { locale: fr, addSuffix: true }) } catch { return '' }
              })()}
            </span>
          )}
        </div>
        <div
          className="text-[13px] leading-relaxed whitespace-pre-wrap p-3 rounded-xl italic"
          style={{
            background: 'var(--private-bg)',
            borderLeft: '3px solid var(--private)',
            color: '#1A2433',
          }}
        >
          {note.contenu}
        </div>
      </div>
      <div className="flex items-start gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
        {onEdit && (
          <button
            type="button"
            onClick={onEdit}
            className="p-1.5 rounded-md text-ink-muted hover:text-[#1A2433] hover:bg-cream"
            aria-label="Modifier"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
        )}
        <button
          type="button"
          onClick={onDelete}
          className="p-1.5 rounded-md text-ink-muted hover:text-status-risk hover:bg-status-risk-bg"
          aria-label="Supprimer"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
}

function TagPicker({
  value,
  onToggle,
  available,
}: {
  value: string[]
  onToggle: (tag: string) => void
  available: string[]
}) {
  return (
    <div className="flex items-center gap-1.5 flex-wrap flex-1">
      <span className="text-[10px] uppercase tracking-[0.08em] text-ink-muted font-bold">
        Tags
      </span>
      {available.map((tag) => {
        const active = value.includes(tag)
        return (
          <button
            key={tag}
            type="button"
            onClick={() => onToggle(tag)}
            className={cn(
              'px-2 py-0.5 rounded-full text-[11px] font-semibold transition-colors',
              active ? 'text-white' : 'bg-white border border-teale-border text-ink-soft hover:text-[#1A2433]'
            )}
            style={active ? { background: 'var(--private)' } : undefined}
          >
            {tag}
          </button>
        )
      })}
    </div>
  )
}

function EditNoteDialog({
  open,
  note,
  onClose,
  onSave,
}: {
  open: boolean
  note: Note | null
  onClose: () => void
  onSave: (patch: Partial<Note>) => void
}) {
  const [contenu, setContenu] = useState('')
  const [tags, setTags] = useState<string[]>([])

  useEffect(() => {
    if (open && note) {
      setContenu(note.contenu)
      setTags(note.tags ?? [])
    }
  }, [open, note])

  function toggleTag(tag: string) {
    setTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!contenu.trim()) return
    onSave({ contenu: contenu.trim(), tags: tags.length ? tags : undefined })
  }

  if (!note) return null

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display font-semibold text-xl flex items-center gap-2">
            <Lock className="h-4 w-4" style={{ color: 'var(--private)' }} />
            Modifier la note privée
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          <Textarea
            className="rounded-xl"
            rows={5}
            value={contenu}
            onChange={(e) => setContenu(e.target.value)}
            autoFocus
          />
          <TagPicker value={tags} onToggle={toggleTag} available={SUGGESTED_TAGS} />
          <DialogFooter>
            <button type="button" className="teale-btn" onClick={onClose}>Annuler</button>
            <button type="submit" className="teale-btn teale-btn-primary" disabled={!contenu.trim()}>
              Enregistrer
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

