import { useState } from 'react'
import { Plus, Trash2, StickyNote } from 'lucide-react'
import { Button } from '../../ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../ui/dialog'
import { Textarea } from '../../ui/textarea'
import { Input } from '../../ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select'
import { formatDate, PHASE_CONFIG } from '../../../lib/utils'
import type { Note, Phase, Client } from '../../../types'

const PHASES: Phase[] = ['Kickoff', 'Onboarding', 'Run', 'Renew']

interface NotesTabProps {
  client: Client
  onAddNote: (note: Omit<Note, 'id'>) => void
  onDeleteNote: (noteId: string) => void
}

function AddNoteModal({
  open, onClose, onSave, currentPhase,
}: {
  open: boolean
  onClose: () => void
  onSave: (note: Omit<Note, 'id'>) => void
  currentPhase: Phase
}) {
  const [form, setForm] = useState({
    contenu: '',
    auteur: 'Sophie Lambert',
    date: new Date().toISOString().split('T')[0],
    phase: currentPhase,
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.contenu.trim()) return
    onSave(form)
    setForm({ contenu: '', auteur: 'Sophie Lambert', date: new Date().toISOString().split('T')[0], phase: currentPhase })
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>Ajouter une note</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Auteur</label>
              <Input className="mt-1" value={form.auteur} onChange={(e) => setForm({ ...form, auteur: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Date</label>
              <Input className="mt-1" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Phase</label>
            <Select value={form.phase} onValueChange={(v) => setForm({ ...form, phase: v as Phase })}>
              <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
              <SelectContent>
                {PHASES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Contenu *</label>
            <Textarea
              className="mt-1"
              required
              rows={4}
              value={form.contenu}
              onChange={(e) => setForm({ ...form, contenu: e.target.value })}
              placeholder="Saisir votre note..."
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Annuler</Button>
            <Button type="submit">Ajouter</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function NotesTab({ client, onAddNote, onDeleteNote }: NotesTabProps) {
  const [open, setOpen] = useState(false)

  const sorted = [...client.notes].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  )

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{client.notes.length} note{client.notes.length !== 1 ? 's' : ''}</p>
        <Button size="sm" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" />
          Ajouter une note
        </Button>
      </div>

      {sorted.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-center text-muted-foreground">
          <StickyNote className="h-8 w-8 mb-2 opacity-40" />
          <p className="text-sm">Aucune note pour ce client.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sorted.map((note) => {
            const phaseConf = PHASE_CONFIG[note.phase]
            return (
              <div key={note.id} className="group rounded-xl border bg-card p-4 hover:shadow-sm transition-shadow">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      <span className="text-xs font-medium">{note.auteur}</span>
                      <span className="text-xs text-muted-foreground">{formatDate(note.date)}</span>
                      <span className={`inline-flex items-center rounded px-1.5 py-0.5 text-xs ${phaseConf.bg} ${phaseConf.text}`}>
                        {note.phase}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{note.contenu}</p>
                  </div>
                  <button
                    onClick={() => onDeleteNote(note.id)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <AddNoteModal
        open={open}
        onClose={() => setOpen(false)}
        onSave={(note) => { onAddNote(note); setOpen(false) }}
        currentPhase={client.phaseActuelle}
      />
    </div>
  )
}
