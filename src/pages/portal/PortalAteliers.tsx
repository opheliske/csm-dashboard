import { useState } from 'react'
import { BookOpen, Clock, Monitor, Users, Search, Send, CheckCircle2, XCircle, Hourglass } from 'lucide-react'
import { usePortalClient } from '../../components/portal/usePortalClient'
import { useCatalogueAteliers } from '../../hooks/useCatalogueAteliers'
import { useClients } from '../../hooks/useClients'
import { useAppToast } from '../../components/layout/Layout'
import { Card, CardContent } from '../../components/ui/card'
import { Input } from '../../components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select'
import { Textarea } from '../../components/ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../components/ui/dialog'
import { formatDate, cn } from '../../lib/utils'
import type { CatalogueAtelier, FormatAtelier, StatutDemandeAtelier } from '../../types'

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

const STATUT_CONFIG: Record<StatutDemandeAtelier, { label: string; bg: string; icon: React.ReactNode }> = {
  demandé:   { label: 'En attente', bg: 'bg-orange-100 text-orange-700', icon: <Hourglass className="h-3.5 w-3.5" /> },
  approuvé:  { label: 'Approuvée',  bg: 'bg-emerald-100 text-emerald-700', icon: <CheckCircle2 className="h-3.5 w-3.5" /> },
  rejeté:    { label: 'Refusée',    bg: 'bg-red-100 text-red-700', icon: <XCircle className="h-3.5 w-3.5" /> },
  planifié:  { label: 'Planifiée',  bg: 'bg-sky-100 text-sky-700', icon: <CheckCircle2 className="h-3.5 w-3.5" /> },
}

function RequestModal({ open, onClose, atelier, onSubmit }: {
  open: boolean
  onClose: () => void
  atelier: CatalogueAtelier | null
  onSubmit: (data: { dateProposee?: string; nbParticipantsEstime?: number; message?: string }) => void
}) {
  const [date, setDate] = useState('')
  const [nb, setNb] = useState<number | ''>('')
  const [message, setMessage] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    onSubmit({
      dateProposee: date || undefined,
      nbParticipantsEstime: nb === '' ? undefined : Number(nb),
      message: message || undefined,
    })
    setDate(''); setNb(''); setMessage('')
  }

  if (!atelier) return null

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display font-bold text-xl">Demander cet atelier</DialogTitle>
        </DialogHeader>
        <div className="bg-white/60 rounded-2xl p-3 mb-4 border border-white/60">
          <p className="font-bold text-sm text-ink-900">{atelier.titre}</p>
          <p className="text-xs text-ink-500 mt-1">{atelier.duree} min · {atelier.format} · {atelier.animateur}</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-ink-500 uppercase tracking-wide">Date souhaitée</label>
              <Input className="mt-1 rounded-xl" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-bold text-ink-500 uppercase tracking-wide">Nb participants estimé</label>
              <Input className="mt-1 rounded-xl" type="number" min={1} value={nb}
                onChange={(e) => setNb(e.target.value === '' ? '' : Number(e.target.value))} />
            </div>
          </div>
          <div>
            <label className="text-xs font-bold text-ink-500 uppercase tracking-wide">Message à votre CSM</label>
            <Textarea className="mt-1 rounded-xl" rows={4}
              placeholder="Contexte, contraintes, public cible..."
              value={message} onChange={(e) => setMessage(e.target.value)} />
          </div>
          <DialogFooter>
            <button type="button" className="btn-secondary" onClick={onClose}>Annuler</button>
            <button type="submit" className="btn-primary">
              <Send className="h-4 w-4" />
              Envoyer la demande
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default function PortalAteliers() {
  const client = usePortalClient()
  const { ateliers } = useCatalogueAteliers()
  const { addAtelierRequest } = useClients()
  const { addToast } = useAppToast()

  const [search, setSearch] = useState('')
  const [filterFormat, setFilterFormat] = useState<string>('all')
  const [filterTheme, setFilterTheme] = useState<string>('all')
  const [requestFor, setRequestFor] = useState<CatalogueAtelier | null>(null)

  if (!client) return null

  const themes = Array.from(new Set(ateliers.map((a) => a.thematique)))
  const requests = client.atelierRequests ?? []

  const filtered = ateliers.filter((a) => {
    const s = search.toLowerCase()
    const matchSearch = a.titre.toLowerCase().includes(s) || a.description.toLowerCase().includes(s)
    const matchFormat = filterFormat === 'all' || a.format === filterFormat
    const matchTheme = filterTheme === 'all' || a.thematique === filterTheme
    return matchSearch && matchFormat && matchTheme
  })

  function handleSubmit(data: { dateProposee?: string; nbParticipantsEstime?: number; message?: string }) {
    if (!requestFor) return
    addAtelierRequest(client!.id, {
      atelierId: requestFor.id,
      ...data,
    })
    addToast('Demande envoyée à votre CSM ✉️')
    setRequestFor(null)
  }

  return (
    <div className="animate-fade-in space-y-6">
      <div>
        <h2 className="font-display font-bold text-3xl text-ink-900 flex items-center gap-2">
          <BookOpen className="h-7 w-7 text-[#1A2433]" />
          Catalogue d'ateliers
        </h2>
        <p className="text-ink-500 mt-1">Demandez un atelier pour vos collaborateurs en quelques clics.</p>
      </div>

      {/* Mes demandes */}
      {requests.length > 0 && (
        <Card className="rounded-3xl border-white/60 glass-card">
          <CardContent className="p-5">
            <h3 className="font-display font-bold text-base text-ink-900 mb-3">Vos demandes en cours</h3>
            <div className="space-y-2">
              {[...requests].sort((a, b) => b.dateCreation.localeCompare(a.dateCreation)).map((r) => {
                const atelier = ateliers.find((a) => a.id === r.atelierId)
                const cfg = STATUT_CONFIG[r.statut]
                return (
                  <div key={r.id} className="flex items-center gap-3 p-3 rounded-2xl bg-white/50 border border-white/60 flex-wrap">
                    <span className={cn('px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1', cfg.bg)}>
                      {cfg.icon}
                      {cfg.label}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm text-ink-900 truncate">{atelier?.titre ?? 'Atelier'}</p>
                      <p className="text-xs text-ink-500">
                        Demandée le {formatDate(r.dateCreation)}
                        {r.dateProposee && <> · pour le {formatDate(r.dateProposee)}</>}
                        {r.nbParticipantsEstime && <> · {r.nbParticipantsEstime} pers.</>}
                      </p>
                      {r.reponseCSM && (
                        <p className="text-xs text-ink-700 mt-1 italic bg-white/60 rounded-xl px-2 py-1">
                          💬 {r.reponseCSM}
                        </p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filtres */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-300" />
          <Input className="pl-9 rounded-2xl glass-card border-white/60" placeholder="Rechercher un atelier..."
            value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={filterFormat} onValueChange={setFilterFormat}>
          <SelectTrigger className="w-36 rounded-2xl glass-card border-white/60"><SelectValue placeholder="Format" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous formats</SelectItem>
            {FORMATS.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterTheme} onValueChange={setFilterTheme}>
          <SelectTrigger className="w-40 rounded-2xl glass-card border-white/60"><SelectValue placeholder="Thématique" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes</SelectItem>
            {themes.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* Grille */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((atelier) => {
          const existingRequest = requests.find((r) => r.atelierId === atelier.id && (r.statut === 'demandé' || r.statut === 'approuvé'))
          return (
            <Card key={atelier.id} className="glass-card rounded-3xl border-white/60 shadow-sm hover:shadow-md transition-all flex flex-col">
              <CardContent className="p-5 flex-1 flex flex-col">
                <div className="flex items-center gap-2 flex-wrap mb-2">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-100 text-purple-700">
                    {atelier.thematique}
                  </span>
                  <span className={cn('px-2.5 py-0.5 rounded-full text-xs font-bold flex items-center gap-1', FORMAT_STYLE[atelier.format])}>
                    {FORMAT_ICON[atelier.format]}
                    {atelier.format}
                  </span>
                </div>
                <h3 className="font-display font-bold text-base text-ink-900 leading-tight">{atelier.titre}</h3>
                <p className="mt-1.5 text-sm text-ink-500 flex-1">{atelier.description}</p>
                <div className="mt-3 flex items-center gap-3 text-xs text-ink-300 font-medium">
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{atelier.duree} min</span>
                  <span>·</span>
                  <span>{atelier.animateur}</span>
                </div>

                <button
                  onClick={() => setRequestFor(atelier)}
                  disabled={!!existingRequest}
                  className={cn(
                    'mt-4 w-full text-sm',
                    existingRequest ? 'btn-secondary cursor-not-allowed opacity-60' : 'btn-primary'
                  )}
                >
                  {existingRequest ? (
                    <>
                      <Hourglass className="h-4 w-4" />
                      Demande {existingRequest.statut === 'approuvé' ? 'approuvée' : 'en attente'}
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Demander cet atelier
                    </>
                  )}
                </button>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {filtered.length === 0 && (
        <div className="flex flex-col items-center py-16 text-center text-ink-300">
          <BookOpen className="h-10 w-10 mb-3 opacity-40" />
          <p className="font-semibold">Aucun atelier ne correspond à votre recherche.</p>
        </div>
      )}

      <RequestModal
        open={!!requestFor}
        atelier={requestFor}
        onClose={() => setRequestFor(null)}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
