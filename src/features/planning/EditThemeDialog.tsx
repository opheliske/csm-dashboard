import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../components/ui/dialog'
import { Input } from '../../components/ui/input'
import { Textarea } from '../../components/ui/textarea'
import type { QuarterTheme } from '../../types'

interface EditThemeDialogProps {
  open: boolean
  onClose: () => void
  quarter: QuarterTheme | null
  onSave: (patch: { themeName: string; description?: string }) => void
}

export function EditThemeDialog({ open, onClose, quarter, onSave }: EditThemeDialogProps) {
  const [themeName, setThemeName] = useState('')
  const [description, setDescription] = useState('')

  useEffect(() => {
    if (open && quarter) {
      setThemeName(quarter.themeName)
      setDescription(quarter.description ?? '')
    }
  }, [open, quarter])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    onSave({ themeName: themeName.trim(), description: description.trim() || undefined })
  }

  if (!quarter) return null

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display font-semibold text-xl">
            Thématique du {quarter.id} · {quarter.year}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-ink-soft uppercase tracking-wide">
              Nom de la thématique *
            </label>
            <Input
              className="mt-1 rounded-full"
              required
              placeholder="ex. Stress & Sommeil"
              value={themeName}
              onChange={(e) => setThemeName(e.target.value)}
              autoFocus
            />
          </div>
          <div>
            <label className="text-xs font-bold text-ink-soft uppercase tracking-wide">
              Description (optionnel)
            </label>
            <Textarea
              className="mt-1 rounded-xl"
              rows={3}
              placeholder="Objectif du trimestre, axes prioritaires..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <DialogFooter>
            <button type="button" className="teale-btn" onClick={onClose}>Annuler</button>
            <button type="submit" className="teale-btn teale-btn-primary" disabled={!themeName.trim()}>
              Enregistrer
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
