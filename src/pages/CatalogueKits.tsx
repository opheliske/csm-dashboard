import { useState } from 'react'
import { Plus, Search, Package, ExternalLink, Mail, Globe, Calendar, Download, Pencil, Trash2, ChevronDown, ChevronUp } from 'lucide-react'
import { useCatalogueKits } from '../hooks/useCatalogueKits'
import { useAppToast } from '../components/layout/Layout'
import { Input } from '../components/ui/input'
import { Card, CardContent } from '../components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { Textarea } from '../components/ui/textarea'
import { format, parseISO, isFuture, differenceInDays } from 'date-fns'
import { fr } from 'date-fns/locale'
import type { CatalogueKit, FormatKit, CibleKit, LetsTalk } from '../types'

// ─── Config ─────────────────────────────────────────────────────────────────────

const FORMATS: { value: FormatKit; label: string; icon: React.ReactNode }[] = [
  { value: 'email',             label: 'Email',             icon: <Mail className="h-3.5 w-3.5" /> },
  { value: 'intranet',          label: 'Intranet',          icon: <Globe className="h-3.5 w-3.5" /> },
  { value: 'invitation-agenda', label: 'Invitation agenda', icon: <Calendar className="h-3.5 w-3.5" /> },
]

const CIBLES: { value: CibleKit; label: string; emoji: string }[] = [
  { value: 'tous',     label: 'Tous',       emoji: '🌍' },
  { value: 'managers', label: 'Managers',   emoji: '🎯' },
  { value: 'salaries', label: 'Salariés',   emoji: '👥' },
  { value: 'codir',    label: 'Codir',      emoji: '💼' },
]

const THEMATIQUES = ['Lancement', 'Onboarding', 'Sensibilisation', 'Activation', 'Let\'s Talk', 'Reporting', 'Renouvellement', 'Autre']

const FORMAT_STYLE: Record<string, string> = {
  email:             'bg-blue-100 text-blue-700',
  intranet:          'bg-purple-100 text-purple-700',
  'invitation-agenda': 'bg-green-100 text-green-700',
  PDF:               'bg-red-100 text-red-700',
  vidéo:             'bg-violet-100 text-violet-700',
  webinaire:         'bg-emerald-100 text-emerald-700',
}

const CIBLE_STYLE: Record<CibleKit, string> = {
  tous:     'bg-sky-100 text-sky-700',
  managers: 'bg-orange-100 text-orange-700',
  salaries: 'bg-green-100 text-green-700',
  codir:    'bg-purple-100 text-purple-700',
}

// Let's Talk Teale — prochaines sessions (configurable ici)
const LETS_TALK_SESSIONS: LetsTalk[] = [
  { id: 'lt-1', titre: 'Let\'s Talk Teale — Mai 2026',    date: '2026-05-15', description: 'Session mensuelle collaborateurs — focus burn-out' },
  { id: 'lt-2', titre: 'Let\'s Talk Teale — Juin 2026',   date: '2026-06-19', description: 'Session mensuelle collaborateurs — relations au travail' },
  { id: 'lt-3', titre: 'Let\'s Talk Teale — Juillet 2026',date: '2026-07-17', description: 'Session mensuelle collaborateurs — charge mentale' },
]

// ─── Calendrier Let's Talk ──────────────────────────────────────────────────────

function LetsTalkCalendar({ kits }: { kits: CatalogueKit[] }) {
  const upcoming = LETS_TALK_SESSIONS
    .filter((lt) => isFuture(parseISO(lt.date)))
    .slice(0, 3)

  const ltKits = kits.filter((k) => k.thematique === 'Let\'s Talk')

  return (
    <div className="glass-card rounded-3xl p-6 mb-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-2xl flex items-center justify-center text-xl"
          style={{ background: 'linear-gradient(135deg, #FF6B8A 0%, #F5C844 100%)' }}>
          📅
        </div>
        <div>
          <h2 className="font-display font-bold text-xl text-ink-900">Prochains Let's Talk Teale</h2>
          <p className="text-sm text-ink-300">Sessions mensuelles collaborateurs</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {upcoming.map((lt) => {
          const jours = differenceInDays(parseISO(lt.date), new Date())
          const associatedKits = ltKits.filter((k) => k.letsTalkId === lt.id || !k.letsTalkId)
          return (
            <div key={lt.id} className="rounded-2xl border-2 border-white bg-white/60 p-4">
              <div className="flex items-start justify-between gap-2 mb-2">
                <p className="font-display font-bold text-base text-ink-900 leading-tight">{lt.titre}</p>
                <span className="shrink-0 px-2 py-0.5 rounded-full text-xs font-bold bg-joy-pink-100 text-joy-pink-600">
                  J-{jours}
                </span>
              </div>
              <p className="text-sm text-ink-500 mb-1">{format(parseISO(lt.date), 'd MMMM yyyy', { locale: fr })}</p>
              {lt.description && <p className="text-xs text-ink-300 mb-3 line-clamp-2">{lt.description}</p>}
              {associatedKits.length > 0 && (
                <div className="space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-ink-300">Kits associés</p>
                  {associatedKits.slice(0, 2).map((k) => (
                    <div key={k.id} className="flex items-center gap-1.5 text-xs text-ink-500">
                      <Package className="h-3 w-3 text-joy-pink-400 shrink-0" />
                      <span className="truncate">{k.titre}</span>
                    </div>
                  ))}
                  {associatedKits.length > 2 && (
                    <p className="text-xs text-ink-300">+{associatedKits.length - 2} autres</p>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ─── Modal formulaire kit ───────────────────────────────────────────────────────

function KitFormModal({ open, onClose, onSave, initial }: {
  open: boolean; onClose: () => void
  onSave: (data: Omit<CatalogueKit, 'id' | 'dateCreation'>) => void
  initial?: CatalogueKit | null
}) {
  const [form, setForm] = useState({
    titre:       initial?.titre       ?? '',
    description: initial?.description ?? '',
    format:      (initial?.format     ?? 'email') as FormatKit,
    cible:       (initial?.cible      ?? 'tous')  as CibleKit,
    thematique:  initial?.thematique  ?? 'Lancement',
    contenu:     initial?.contenu     ?? '',
    lien:        initial?.lien        ?? '',
    letsTalkId:  initial?.letsTalkId  ?? '',
  })
  const [imageUrl, setImageUrl] = useState('')
  const [imageUrls, setImageUrls] = useState<string[]>(initial?.imageUrls ?? [])

  function addImage() {
    if (imageUrl.trim()) { setImageUrls((prev) => [...prev, imageUrl.trim()]); setImageUrl('') }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    onSave({
      titre:       form.titre,
      description: form.description,
      format:      form.format,
      cible:       form.cible,
      thematique:  form.thematique,
      contenu:     form.contenu  || undefined,
      imageUrls:   imageUrls.length ? imageUrls : undefined,
      lien:        form.lien     || undefined,
      letsTalkId:  form.letsTalkId || undefined,
    })
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display font-bold text-xl">
            {initial ? 'Modifier le kit' : 'Nouveau kit de communication'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-ink-500 uppercase tracking-wide">Titre *</label>
            <Input className="mt-1 rounded-xl" required value={form.titre} onChange={(e) => setForm({ ...form, titre: e.target.value })} />
          </div>
          <div>
            <label className="text-xs font-bold text-ink-500 uppercase tracking-wide">Description courte *</label>
            <Textarea className="mt-1 rounded-xl" required rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-ink-500 uppercase tracking-wide">Format</label>
              <Select value={form.format} onValueChange={(v) => setForm({ ...form, format: v as FormatKit })}>
                <SelectTrigger className="mt-1 rounded-xl"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {FORMATS.map((f) => <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-bold text-ink-500 uppercase tracking-wide">Audience cible</label>
              <Select value={form.cible} onValueChange={(v) => setForm({ ...form, cible: v as CibleKit })}>
                <SelectTrigger className="mt-1 rounded-xl"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CIBLES.map((c) => <SelectItem key={c.value} value={c.value}>{c.emoji} {c.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-ink-500 uppercase tracking-wide">Thématique</label>
              <Select value={form.thematique} onValueChange={(v) => setForm({ ...form, thematique: v })}>
                <SelectTrigger className="mt-1 rounded-xl"><SelectValue /></SelectTrigger>
                <SelectContent>{THEMATIQUES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-bold text-ink-500 uppercase tracking-wide">Let's Talk associé</label>
              <Select value={form.letsTalkId} onValueChange={(v) => setForm({ ...form, letsTalkId: v })}>
                <SelectTrigger className="mt-1 rounded-xl"><SelectValue placeholder="Aucun" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Aucun</SelectItem>
                  {LETS_TALK_SESSIONS.map((lt) => <SelectItem key={lt.id} value={lt.id}>{lt.titre}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-ink-500 uppercase tracking-wide">Corps du message</label>
            <Textarea className="mt-1 rounded-xl font-mono text-sm" rows={6}
              placeholder="Texte du kit (email, post intranet, corps d'invitation...)"
              value={form.contenu}
              onChange={(e) => setForm({ ...form, contenu: e.target.value })}
            />
          </div>

          <div>
            <label className="text-xs font-bold text-ink-500 uppercase tracking-wide">Images (URLs)</label>
            <div className="mt-1 flex gap-2">
              <Input className="rounded-xl" placeholder="https://..." value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} />
              <button type="button" className="btn-secondary shrink-0" onClick={addImage}>Ajouter</button>
            </div>
            {imageUrls.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {imageUrls.map((url, i) => (
                  <div key={i} className="flex items-center gap-1 bg-white/60 rounded-xl px-3 py-1 text-xs">
                    <span className="max-w-[160px] truncate text-ink-500">{url}</span>
                    <button type="button" className="text-red-400 hover:text-red-600 ml-1"
                      onClick={() => setImageUrls((prev) => prev.filter((_, j) => j !== i))}>×</button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="text-xs font-bold text-ink-500 uppercase tracking-wide">Lien externe (optionnel)</label>
            <Input className="mt-1 rounded-xl" placeholder="https://drive.google.com/..." value={form.lien} onChange={(e) => setForm({ ...form, lien: e.target.value })} />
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

// ─── Carte kit ──────────────────────────────────────────────────────────────────

function KitCard({ kit, onEdit, onDelete }: { kit: CatalogueKit; onEdit: () => void; onDelete: () => void }) {
  const [expanded, setExpanded] = useState(false)
  const cibleCfg = CIBLES.find((c) => c.value === (kit.cible ?? 'tous'))!
  const formatLabel = FORMATS.find((f) => f.value === kit.format)?.label ?? kit.format

  function handleDownload() {
    const content = [
      `# ${kit.titre}`,
      `Format : ${formatLabel} | Audience : ${cibleCfg.label} | Thématique : ${kit.thematique}`,
      '',
      kit.description,
      '',
      kit.contenu ?? '',
    ].join('\n')
    const blob = new Blob([content], { type: 'text/plain' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href     = url
    a.download = `${kit.titre.replace(/\s+/g, '_')}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <Card className="group glass-card rounded-3xl border-white/60 shadow-sm hover:shadow-md transition-all">
      <CardContent className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${FORMAT_STYLE[kit.format] ?? 'bg-gray-100 text-gray-600'}`}>
                {formatLabel}
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${CIBLE_STYLE[kit.cible ?? 'tous']}`}>
                {cibleCfg.emoji} {cibleCfg.label}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/60 text-ink-500">
                {kit.thematique}
              </span>
            </div>
            <h3 className="font-display font-bold text-base text-ink-900 leading-tight">{kit.titre}</h3>
            <p className="mt-1 text-sm text-ink-500 line-clamp-2">{kit.description}</p>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
            <button onClick={onEdit} className="p-1.5 rounded-xl hover:bg-white/60 text-ink-300 hover:text-ink-700">
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button onClick={onDelete} className="p-1.5 rounded-xl hover:bg-red-50 text-ink-300 hover:text-red-500">
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Images preview */}
        {kit.imageUrls && kit.imageUrls.length > 0 && (
          <div className="mt-3 flex gap-2 flex-wrap">
            {kit.imageUrls.map((url, i) => (
              <img key={i} src={url} alt="" className="h-16 w-24 object-cover rounded-xl border border-white/60"
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }} />
            ))}
          </div>
        )}

        {/* Corps du message — expandable */}
        {kit.contenu && (
          <div className="mt-3">
            <button
              onClick={() => setExpanded((v) => !v)}
              className="flex items-center gap-1 text-xs font-bold text-joy-pink-500 hover:text-joy-pink-600"
            >
              {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
              {expanded ? 'Masquer le contenu' : 'Voir le contenu'}
            </button>
            {expanded && (
              <pre className="mt-2 text-xs text-ink-700 bg-white/70 rounded-2xl p-4 whitespace-pre-wrap font-sans leading-relaxed max-h-48 overflow-y-auto">
                {kit.contenu}
              </pre>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="mt-4 flex items-center gap-3">
          {kit.lien && (
            <a href={kit.lien} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-1 text-xs font-bold text-joy-pink-500 hover:text-joy-pink-600">
              <ExternalLink className="h-3.5 w-3.5" />
              Accéder au kit
            </a>
          )}
          <button onClick={handleDownload}
            className="flex items-center gap-1 text-xs font-bold text-ink-500 hover:text-ink-900 ml-auto">
            <Download className="h-3.5 w-3.5" />
            Télécharger
          </button>
        </div>
      </CardContent>
    </Card>
  )
}

// ─── Page principale ────────────────────────────────────────────────────────────

export default function CatalogueKits() {
  const { kits, addKit, updateKit, deleteKit } = useCatalogueKits()
  const { addToast } = useAppToast()
  const [search, setSearch]           = useState('')
  const [filterFormat, setFilterFormat] = useState<string>('all')
  const [filterCible, setFilterCible]   = useState<string>('all')
  const [filterTheme, setFilterTheme]   = useState<string>('all')
  const [formOpen, setFormOpen]         = useState(false)
  const [editing, setEditing]           = useState<CatalogueKit | null>(null)
  const [deleteConfirm, setDeleteConfirm] = useState<CatalogueKit | null>(null)

  const themes = Array.from(new Set(kits.map((k) => k.thematique)))

  const filtered = kits.filter((k) => {
    const matchSearch = k.titre.toLowerCase().includes(search.toLowerCase()) ||
      k.thematique.toLowerCase().includes(search.toLowerCase()) ||
      (k.contenu ?? '').toLowerCase().includes(search.toLowerCase())
    const matchFormat = filterFormat === 'all' || k.format === filterFormat
    const matchCible  = filterCible  === 'all' || (k.cible ?? 'tous') === filterCible
    const matchTheme  = filterTheme  === 'all' || k.thematique === filterTheme
    return matchSearch && matchFormat && matchCible && matchTheme
  })

  return (
    <div className="animate-fade-in pb-10 space-y-0">

      {/* Header */}
      <div className="mb-6 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display font-bold text-3xl text-ink-900">Kits de communication</h1>
          <p className="text-sm text-ink-300 font-medium mt-1">{kits.length} kit{kits.length !== 1 ? 's' : ''} disponibles</p>
        </div>
        <button className="btn-primary" onClick={() => { setEditing(null); setFormOpen(true) }}>
          <Plus className="h-4 w-4" />
          Nouveau kit
        </button>
      </div>

      {/* Calendrier Let's Talk */}
      <LetsTalkCalendar kits={kits} />

      {/* Filtres */}
      <div className="mb-5 flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-300" />
          <Input className="pl-9 rounded-2xl glass-card border-white/60" placeholder="Rechercher dans les kits..."
            value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={filterFormat} onValueChange={setFilterFormat}>
          <SelectTrigger className="w-44 rounded-2xl glass-card border-white/60"><SelectValue placeholder="Format" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les formats</SelectItem>
            {FORMATS.map((f) => <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterCible} onValueChange={setFilterCible}>
          <SelectTrigger className="w-40 rounded-2xl glass-card border-white/60"><SelectValue placeholder="Audience" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes audiences</SelectItem>
            {CIBLES.map((c) => <SelectItem key={c.value} value={c.value}>{c.emoji} {c.label}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterTheme} onValueChange={setFilterTheme}>
          <SelectTrigger className="w-44 rounded-2xl glass-card border-white/60"><SelectValue placeholder="Thématique" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes</SelectItem>
            {themes.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* Grille */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((kit) => (
          <KitCard key={kit.id} kit={kit}
            onEdit={() => { setEditing(kit); setFormOpen(true) }}
            onDelete={() => setDeleteConfirm(kit)}
          />
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="flex flex-col items-center py-16 text-center text-ink-300">
          <Package className="h-10 w-10 mb-3 opacity-40" />
          <p className="font-semibold">Aucun kit trouvé.</p>
        </div>
      )}

      {/* Modals */}
      <KitFormModal
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditing(null) }}
        initial={editing}
        onSave={(data) => {
          if (editing) { updateKit(editing.id, data); addToast('Kit modifié') }
          else { addKit(data); addToast('Kit créé') }
          setFormOpen(false); setEditing(null)
        }}
      />

      <Dialog open={!!deleteConfirm} onOpenChange={(v) => !v && setDeleteConfirm(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Supprimer le kit ?</DialogTitle></DialogHeader>
          <p className="text-sm text-ink-500">"{deleteConfirm?.titre}" sera définitivement supprimé.</p>
          <DialogFooter>
            <button className="btn-secondary" onClick={() => setDeleteConfirm(null)}>Annuler</button>
            <button className="btn-primary" style={{ background: '#ef4444' }} onClick={() => {
              if (deleteConfirm) { deleteKit(deleteConfirm.id); addToast('Kit supprimé', 'info') }
              setDeleteConfirm(null)
            }}>Supprimer</button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
