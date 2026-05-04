import { useState } from 'react'
import { Plus, Search, BookOpen, Clock, Monitor, Users, Pencil, Trash2, ExternalLink, FileText } from 'lucide-react'
import { useCatalogueAteliers } from '../hooks/useCatalogueAteliers'
import { useAppToast } from '../components/layout/Layout'
import { Input } from '../components/ui/input'
import { Card, CardContent } from '../components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { Textarea } from '../components/ui/textarea'
import type { CatalogueAtelier, FormatAtelier } from '../types'

// URL du formulaire Notion pour les demandes d'ateliers — à personnaliser
const NOTION_DEMANDE_URL = 'https://www.notion.so'

const FORMATS: FormatAtelier[] = ['présentiel', 'visio', 'hybride']
const FORMAT_ICON: Record<FormatAtelier, React.ReactNode> = {
  présentiel: <Users className="h-3.5 w-3.5" />,
  visio:      <Monitor className="h-3.5 w-3.5" />,
  hybride:    <Monitor className="h-3.5 w-3.5" />,
}
const FORMAT_STYLE: Record<FormatAtelier, string> = {
  présentiel: 'bg-orange-100 text-orange-700',
  visio:      'bg-blue-100 text-blue-700',
  hybride:    'bg-purple-100 text-purple-700',
}

const THEMATIQUES = ['Management', 'Prévention', 'Bien-être', 'Communication', 'Leadership', 'Autre']

// ─── Modal formulaire atelier ───────────────────────────────────────────────────

function AtelierFormModal({ open, onClose, onSave, initial }: {
  open: boolean; onClose: () => void
  onSave: (data: Omit<CatalogueAtelier, 'id' | 'dateCreation'>) => void
  initial?: CatalogueAtelier | null
}) {
  const [form, setForm] = useState({
    titre:               initial?.titre               ?? '',
    description:         initial?.description         ?? '',
    duree:               initial?.duree               ?? 60,
    format:              (initial?.format             ?? 'visio') as FormatAtelier,
    thematique:          initial?.thematique          ?? 'Bien-être',
    animateur:           initial?.animateur           ?? '',
    supportTemplateUrl:  initial?.supportTemplateUrl  ?? '',
    programme:           initial?.programme           ?? '',
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    onSave({
      titre:              form.titre,
      description:        form.description,
      duree:              form.duree,
      format:             form.format,
      thematique:         form.thematique,
      animateur:          form.animateur,
      supportTemplateUrl: form.supportTemplateUrl || undefined,
      programme:          form.programme          || undefined,
    })
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display font-bold text-xl">
            {initial ? 'Modifier l\'atelier' : 'Nouvel atelier'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-ink-500 uppercase tracking-wide">Titre *</label>
            <Input className="mt-1 rounded-xl" required value={form.titre} onChange={(e) => setForm({ ...form, titre: e.target.value })} />
          </div>
          <div>
            <label className="text-xs font-bold text-ink-500 uppercase tracking-wide">Description *</label>
            <Textarea className="mt-1 rounded-xl" required rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-bold text-ink-500 uppercase tracking-wide">Durée (min) *</label>
              <Input className="mt-1 rounded-xl" type="number" required min={15} value={form.duree}
                onChange={(e) => setForm({ ...form, duree: Number(e.target.value) })} />
            </div>
            <div>
              <label className="text-xs font-bold text-ink-500 uppercase tracking-wide">Format</label>
              <Select value={form.format} onValueChange={(v) => setForm({ ...form, format: v as FormatAtelier })}>
                <SelectTrigger className="mt-1 rounded-xl"><SelectValue /></SelectTrigger>
                <SelectContent>{FORMATS.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-bold text-ink-500 uppercase tracking-wide">Thématique</label>
              <Select value={form.thematique} onValueChange={(v) => setForm({ ...form, thematique: v })}>
                <SelectTrigger className="mt-1 rounded-xl"><SelectValue /></SelectTrigger>
                <SelectContent>{THEMATIQUES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <label className="text-xs font-bold text-ink-500 uppercase tracking-wide">Animateur *</label>
            <Input className="mt-1 rounded-xl" required value={form.animateur}
              onChange={(e) => setForm({ ...form, animateur: e.target.value })} />
          </div>
          <div>
            <label className="text-xs font-bold text-ink-500 uppercase tracking-wide">Programme de l'atelier</label>
            <Textarea className="mt-1 rounded-xl" rows={4}
              placeholder="1. Introduction (10 min)&#10;2. Exercice principal (30 min)&#10;3. Débrief collectif (15 min)&#10;4. Q&R (5 min)"
              value={form.programme}
              onChange={(e) => setForm({ ...form, programme: e.target.value })}
            />
          </div>
          <div>
            <label className="text-xs font-bold text-ink-500 uppercase tracking-wide">Lien support / template</label>
            <Input className="mt-1 rounded-xl" placeholder="https://drive.google.com/..."
              value={form.supportTemplateUrl}
              onChange={(e) => setForm({ ...form, supportTemplateUrl: e.target.value })} />
          </div>
          <DialogFooter>
            <button type="button" className="btn-secondary" onClick={onClose}>Annuler</button>
            <button type="submit" className="btn-primary">{initial ? 'Enregistrer' : 'Créer'}</button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// ─── Page principale ────────────────────────────────────────────────────────────

export default function CatalogueAteliers() {
  const { ateliers, addAtelier, updateAtelier, deleteAtelier } = useCatalogueAteliers()
  const { addToast } = useAppToast()
  const [search, setSearch]               = useState('')
  const [filterFormat, setFilterFormat]   = useState<string>('all')
  const [filterTheme, setFilterTheme]     = useState<string>('all')
  const [formOpen, setFormOpen]           = useState(false)
  const [editing, setEditing]             = useState<CatalogueAtelier | null>(null)
  const [deleteConfirm, setDeleteConfirm] = useState<CatalogueAtelier | null>(null)
  const [expandedProg, setExpandedProg]   = useState<string | null>(null)

  const themes = Array.from(new Set(ateliers.map((a) => a.thematique)))

  const filtered = ateliers.filter((a) => {
    const matchSearch = a.titre.toLowerCase().includes(search.toLowerCase()) ||
      a.animateur.toLowerCase().includes(search.toLowerCase()) ||
      (a.programme ?? '').toLowerCase().includes(search.toLowerCase())
    const matchFormat = filterFormat === 'all' || a.format === filterFormat
    const matchTheme  = filterTheme  === 'all' || a.thematique === filterTheme
    return matchSearch && matchFormat && matchTheme
  })

  return (
    <div className="animate-fade-in pb-10 space-y-6">

      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display font-semibold text-[26px] tracking-[-0.01em] text-[#1A2433]">Catalogue ateliers</h1>
          <p className="text-[12.5px] text-ink-muted mt-0.5">{ateliers.length} atelier{ateliers.length !== 1 ? 's' : ''} disponibles</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {/* Bouton demande Notion */}
          <a
            href={NOTION_DEMANDE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary"
          >
            <FileText className="h-4 w-4" />
            Demander un atelier (Notion)
          </a>
          <button className="btn-primary" onClick={() => { setEditing(null); setFormOpen(true) }}>
            <Plus className="h-4 w-4" />
            Nouvel atelier
          </button>
        </div>
      </div>

      {/* Filtres */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-300" />
          <Input className="pl-9 rounded-full bg-white border-teale-border" placeholder="Rechercher..."
            value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={filterFormat} onValueChange={setFilterFormat}>
          <SelectTrigger className="w-36 rounded-full bg-white border-teale-border"><SelectValue placeholder="Format" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous formats</SelectItem>
            {FORMATS.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterTheme} onValueChange={setFilterTheme}>
          <SelectTrigger className="w-40 rounded-full bg-white border-teale-border"><SelectValue placeholder="Thématique" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes</SelectItem>
            {themes.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* Grille */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((atelier) => (
          <Card key={atelier.id} className="group bg-white rounded-teale border border-teale-border shadow-sm hover:shadow-teale transition-all">
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-2">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-100 text-purple-700">
                      {atelier.thematique}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold flex items-center gap-1 ${FORMAT_STYLE[atelier.format]}`}>
                      {FORMAT_ICON[atelier.format]}
                      {atelier.format}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-base text-ink-900 leading-tight">{atelier.titre}</h3>
                  <p className="mt-1.5 text-sm text-ink-500 line-clamp-2">{atelier.description}</p>
                  <div className="mt-3 flex items-center gap-3 text-xs text-ink-300 font-medium">
                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{atelier.duree} min</span>
                    <span>·</span>
                    <span>{atelier.animateur}</span>
                  </div>

                  {/* Programme */}
                  {atelier.programme && (
                    <div className="mt-3">
                      <button
                        onClick={() => setExpandedProg(expandedProg === atelier.id ? null : atelier.id)}
                        className="text-xs font-bold text-[#1A2433] hover:underline"
                      >
                        {expandedProg === atelier.id ? '▲ Masquer le programme' : '▼ Voir le programme'}
                      </button>
                      {expandedProg === atelier.id && (
                        <pre className="mt-2 text-xs text-ink-700 bg-white/70 rounded-2xl p-3 whitespace-pre-wrap font-sans leading-relaxed">
                          {atelier.programme}
                        </pre>
                      )}
                    </div>
                  )}

                  {/* Lien support */}
                  {atelier.supportTemplateUrl && (
                    <a
                      href={atelier.supportTemplateUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 flex items-center gap-1 text-xs font-bold text-[#1A2433] hover:underline"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Support / template
                    </a>
                  )}
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                  <button onClick={() => { setEditing(atelier); setFormOpen(true) }}
                    className="p-1.5 rounded-xl hover:bg-white/60 text-ink-300 hover:text-ink-700">
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button onClick={() => setDeleteConfirm(atelier)}
                    className="p-1.5 rounded-xl hover:bg-red-50 text-ink-300 hover:text-red-500">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="flex flex-col items-center py-16 text-center text-ink-300">
          <BookOpen className="h-10 w-10 mb-3 opacity-40" />
          <p className="font-semibold">Aucun atelier trouvé.</p>
          <a href={NOTION_DEMANDE_URL} target="_blank" rel="noopener noreferrer"
            className="mt-3 btn-secondary text-sm">
            <FileText className="h-4 w-4" />
            Faire une demande à l'équipe Care
          </a>
        </div>
      )}

      <AtelierFormModal
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditing(null) }}
        initial={editing}
        onSave={(data) => {
          if (editing) { updateAtelier(editing.id, data); addToast('Atelier modifié') }
          else { addAtelier(data); addToast('Atelier créé') }
          setFormOpen(false); setEditing(null)
        }}
      />

      <Dialog open={!!deleteConfirm} onOpenChange={(v) => !v && setDeleteConfirm(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Supprimer l'atelier ?</DialogTitle></DialogHeader>
          <p className="text-sm text-ink-500">"{deleteConfirm?.titre}" sera définitivement supprimé.</p>
          <DialogFooter>
            <button className="btn-secondary" onClick={() => setDeleteConfirm(null)}>Annuler</button>
            <button className="btn-primary" style={{ background: '#C0392B', borderColor: '#C0392B' }} onClick={() => {
              if (deleteConfirm) { deleteAtelier(deleteConfirm.id); addToast('Atelier supprimé', 'info') }
              setDeleteConfirm(null)
            }}>Supprimer</button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
