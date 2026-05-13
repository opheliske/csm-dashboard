import { useState } from 'react'
import { Plus, Package, ExternalLink, Trash2, Calendar, Download } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../ui/dialog'
import { Input } from '../../ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select'
import { formatDate } from '../../../lib/utils'
import { useCatalogueKits } from '../../../hooks/useCatalogueKits'
import type { CommKit } from '../../../features/comm-kits/types'
import type { KitPartage, Phase, Client, CibleKit, FormatKit } from '../../../types'

const PHASES: Phase[] = ['Kickoff', 'Onboarding', 'Run', 'Renew']

const CANAUX = ['Email', 'Slack', 'Teams', 'WhatsApp', 'Intranet', 'Autre']

const CIBLES: { value: CibleKit; label: string; emoji: string }[] = [
  { value: 'tous',     label: 'Tous',     emoji: '🌍' },
  { value: 'managers', label: 'Managers', emoji: '🎯' },
  { value: 'salaries', label: 'Salariés', emoji: '👥' },
  { value: 'codir',    label: 'Codir',    emoji: '💼' },
]

const FORMATS_ENVOI: { value: FormatKit; label: string }[] = [
  { value: 'email',             label: 'Email' },
  { value: 'intranet',          label: 'Intranet' },
  { value: 'invitation-agenda', label: 'Invitation agenda' },
]

const CIBLE_STYLE: Record<CibleKit, string> = {
  tous:     'bg-sky-100 text-sky-700',
  managers: 'bg-orange-100 text-orange-700',
  salaries: 'bg-green-100 text-green-700',
  codir:    'bg-purple-100 text-purple-700',
}

// ─── Modal sélection + planification ───────────────────────────────────────────

function SelectKitModal({ open, onClose, onSave, currentPhase }: {
  open: boolean; onClose: () => void
  onSave: (kit: Omit<KitPartage, 'id'>) => void
  currentPhase: Phase
}) {
  const { kits } = useCatalogueKits()
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<CommKit | null>(null)
  const [form, setForm] = useState({
    canal: 'Email',
    datePartage: new Date().toISOString().split('T')[0],
    dateEnvoiPlanifie: '',
    phase: currentPhase,
    cible: 'tous' as CibleKit,
    formatEnvoi: 'email' as FormatKit,
  })

  const filtered = kits.filter(
    (k) => k.title.toLowerCase().includes(search.toLowerCase()) ||
      k.thematique.toLowerCase().includes(search.toLowerCase())
  )

  function handleSave() {
    if (!selected) return
    onSave({
      kitId: selected.id,
      canal: form.canal,
      datePartage: form.datePartage,
      phase: form.phase,
      dateEnvoiPlanifie: form.dateEnvoiPlanifie || undefined,
      cible: form.cible,
      formatEnvoi: form.formatEnvoi,
    })
    setSelected(null); setSearch('')
    setForm({ canal: 'Email', datePartage: new Date().toISOString().split('T')[0], dateEnvoiPlanifie: '', phase: currentPhase, cible: 'tous', formatEnvoi: 'email' })
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-display font-bold text-xl">Planifier un kit de communication</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <Input className="rounded-xl" placeholder="Rechercher par titre ou thématique..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <div className="max-h-52 overflow-y-auto space-y-2 pr-1">
            {filtered.map((kit) => (
              <button key={kit.id} type="button" onClick={() => setSelected(kit)}
                className={`w-full text-left rounded-xl border p-3 transition-all hover:bg-cream ${selected?.id === kit.id ? 'border-[#1A2433] bg-cream' : 'border-teale-border bg-white'}`}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-ink-900">{kit.title}</p>
                    <p className="text-xs text-ink-300 mt-0.5">{kit.shortDescription}</p>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    {kit.formats[0] && (
                      <span className="text-xs rounded-full bg-white/60 px-2 py-0.5 text-ink-500">{kit.formats[0]}</span>
                    )}
                    <span className="text-xs rounded-full bg-white/60 px-2 py-0.5 text-ink-500">{kit.thematique}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {selected && (
            <div className="border-t border-white/60 pt-4 space-y-3">
              <p className="text-xs font-bold text-ink-300 uppercase tracking-wider">Paramètres de planification</p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-ink-500">Date de partage</label>
                  <Input className="mt-1 rounded-xl" type="date" value={form.datePartage} onChange={(e) => setForm({ ...form, datePartage: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-bold text-ink-500">Date d'envoi planifiée aux collaborateurs</label>
                  <Input className="mt-1 rounded-xl" type="date" value={form.dateEnvoiPlanifie} onChange={(e) => setForm({ ...form, dateEnvoiPlanifie: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-bold text-ink-500">Audience cible</label>
                  <Select value={form.cible} onValueChange={(v) => setForm({ ...form, cible: v as CibleKit })}>
                    <SelectTrigger className="mt-1 rounded-xl"><SelectValue /></SelectTrigger>
                    <SelectContent>{CIBLES.map((c) => <SelectItem key={c.value} value={c.value}>{c.emoji} {c.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs font-bold text-ink-500">Format d'envoi</label>
                  <Select value={form.formatEnvoi} onValueChange={(v) => setForm({ ...form, formatEnvoi: v as FormatKit })}>
                    <SelectTrigger className="mt-1 rounded-xl"><SelectValue /></SelectTrigger>
                    <SelectContent>{FORMATS_ENVOI.map((f) => <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs font-bold text-ink-500">Canal interne</label>
                  <Select value={form.canal} onValueChange={(v) => setForm({ ...form, canal: v })}>
                    <SelectTrigger className="mt-1 rounded-xl"><SelectValue /></SelectTrigger>
                    <SelectContent>{CANAUX.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs font-bold text-ink-500">Phase</label>
                  <Select value={form.phase} onValueChange={(v) => setForm({ ...form, phase: v as Phase })}>
                    <SelectTrigger className="mt-1 rounded-xl"><SelectValue /></SelectTrigger>
                    <SelectContent>{PHASES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}
        </div>
        <DialogFooter>
          <button className="btn-secondary" onClick={onClose}>Annuler</button>
          <button className="btn-primary" onClick={handleSave} disabled={!selected}>Planifier</button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ─── KitsTab ────────────────────────────────────────────────────────────────────

interface KitsTabProps {
  client: Client
  onAddKit: (kit: Omit<KitPartage, 'id'>) => void
  onDeleteKit: (kitId: string) => void
}

export function KitsTab({ client, onAddKit, onDeleteKit }: KitsTabProps) {
  const [open, setOpen] = useState(false)
  const { getKit } = useCatalogueKits()

  const sorted = [...client.kitsPartages].sort(
    (a, b) => new Date(b.datePartage).getTime() - new Date(a.datePartage).getTime()
  )

  function handleDownload(kit: ReturnType<typeof getKit>, kp: KitPartage) {
    if (!kit) return
    const cible = CIBLES.find((c) => c.value === (kp.cible ?? 'tous'))
    const content = [
      `# ${kit.title}`,
      `Format : ${kp.formatEnvoi ?? kit.formats[0] ?? 'email'} | Audience : ${cible?.label ?? 'Tous'}`,
      `Partagé le : ${formatDate(kp.datePartage)} | Canal : ${kp.canal}`,
      kp.dateEnvoiPlanifie ? `Envoi planifié le : ${formatDate(kp.dateEnvoiPlanifie)}` : '',
      '',
      kit.shortDescription,
      '',
      kit.files[0]?.copyableContent ?? '',
    ].filter(Boolean).join('\n')
    const blob = new Blob([content], { type: 'text/plain' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href     = url
    a.download = `${kit.title.replace(/\s+/g, '_')}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm font-medium text-ink-500">
          {client.kitsPartages.length} kit{client.kitsPartages.length !== 1 ? 's' : ''} planifié{client.kitsPartages.length !== 1 ? 's' : ''}
        </p>
        <button className="btn-primary text-sm" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" />
          Planifier un kit
        </button>
      </div>

      {sorted.length === 0 ? (
        <div className="flex flex-col items-center py-10 text-center text-ink-300">
          <Package className="h-8 w-8 mb-2 opacity-40" />
          <p className="text-sm">Aucun kit planifié pour ce client.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sorted.map((kp) => {
            const kit   = getKit(kp.kitId)
            const cible = CIBLES.find((c) => c.value === (kp.cible ?? 'tous'))
            const externalHref = kit?.files[0]?.fileUrl
            return (
              <div key={kp.id} className="group rounded-xl border border-teale-border bg-white p-4 hover:bg-cream transition-all">
                <div className="flex items-start gap-3">
                  <Package className="h-4 w-4 text-status-info shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-ink-900 truncate">{kit?.title ?? 'Kit inconnu'}</p>
                    <div className="mt-1.5 flex items-center gap-2 flex-wrap">
                      {cible && (
                        <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${CIBLE_STYLE[cible.value]}`}>
                          {cible.emoji} {cible.label}
                        </span>
                      )}
                      <span className="text-xs text-ink-300">{kp.formatEnvoi ?? kit?.formats[0] ?? 'email'}</span>
                      <span className="text-xs text-ink-300">· {kp.canal}</span>
                      <span className="text-xs text-ink-300">· {kp.phase}</span>
                    </div>
                    <div className="mt-2 flex items-center gap-4 flex-wrap">
                      <span className="flex items-center gap-1 text-xs text-ink-500">
                        <Calendar className="h-3 w-3" />
                        Partagé le {formatDate(kp.datePartage)}
                      </span>
                      {kp.dateEnvoiPlanifie && (
                        <span className="flex items-center gap-1 text-xs font-bold text-status-info">
                          <Calendar className="h-3 w-3" />
                          Envoi prévu le {formatDate(kp.dateEnvoiPlanifie)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {externalHref && (
                      <a href={externalHref} target="_blank" rel="noopener noreferrer"
                        className="p-1.5 rounded-xl hover:bg-white/60 text-ink-300 hover:text-ink-700">
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                    <button onClick={() => handleDownload(kit, kp)}
                      className="p-1.5 rounded-xl hover:bg-white/60 text-ink-300 hover:text-ink-700">
                      <Download className="h-3.5 w-3.5" />
                    </button>
                    <button onClick={() => onDeleteKit(kp.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-xl hover:bg-red-50 text-ink-300 hover:text-red-500">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <SelectKitModal
        open={open} onClose={() => setOpen(false)}
        onSave={(kit) => { onAddKit(kit); setOpen(false) }}
        currentPhase={client.phaseActuelle}
      />
    </div>
  )
}
