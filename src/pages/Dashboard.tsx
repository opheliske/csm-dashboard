import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import { Plus, BookOpen, Package, Trophy, BarChart3 } from 'lucide-react'
import { motion } from 'framer-motion'
import { useClients } from '../hooks/useClients'
import { useAppToast } from '../components/layout/Layout'
import { useGamification, getLevelThreshold } from '../hooks/useGamification'
import { JoyDrop } from '../components/JoyDrop'
import { AddClientModal } from '../components/modals/AddClientModal'
import { JoyClientCard } from '../components/client/JoyClientCard'
import { joursAvantChurn } from '../lib/utils'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../components/ui/dialog'
import { Input } from '../components/ui/input'
import { Textarea } from '../components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import type { QBRDocument } from '../types'

function getDashboardMood(clients: ReturnType<typeof useClients>['clients']): import('../components/JoyDrop').JoyMood {
  const hasRisk = clients.some((c) => c.santeActuelle === 'À risque')
  const hasWatch = clients.some((c) => c.santeActuelle === 'À surveiller')
  const allWell  = clients.every((c) => c.santeActuelle === 'Excellent' || c.santeActuelle === 'Bon')
  if (hasRisk)  return 'risque'
  if (hasWatch) return 'surveiller'
  if (allWell)  return 'excellent'
  return 'bon'
}

function getMissionClient(clients: ReturnType<typeof useClients>['clients']) {
  const riskClient = clients.find((c) => c.santeActuelle === 'À risque')
  if (riskClient) {
    return { message: `Contacter ${riskClient.nom} — en situation de risque`, clientId: riskClient.id }
  }
  const sorted = [...clients].sort((a, b) => {
    const lastA = a.notes.length ? a.notes[a.notes.length - 1].date : '2000-01-01'
    const lastB = b.notes.length ? b.notes[b.notes.length - 1].date : '2000-01-01'
    return lastA.localeCompare(lastB)
  })
  const target = sorted[0]
  if (target) return { message: `Logger une note sur ${target.nom} — pas de news récente`, clientId: target.id }
  return null
}

// ─── Modal QBR ─────────────────────────────────────────────────────────────────

function CreateQBRModal({ open, onClose, clients, onSave }: {
  open: boolean
  onClose: () => void
  clients: ReturnType<typeof useClients>['clients']
  onSave: (clientId: string, doc: Omit<QBRDocument, 'id'>) => void
}) {
  const [clientId, setClientId] = useState('')
  const [form, setForm] = useState({ titre: '', date: new Date().toISOString().split('T')[0], lien: '', notes: '' })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!clientId) return
    onSave(clientId, { titre: form.titre, date: form.date, lien: form.lien || undefined, notes: form.notes || undefined })
    setForm({ titre: '', date: new Date().toISOString().split('T')[0], lien: '', notes: '' })
    setClientId('')
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display font-bold text-xl">Créer une QBR</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-ink-500 uppercase tracking-wide">Client *</label>
            <Select value={clientId} onValueChange={setClientId}>
              <SelectTrigger className="mt-1 rounded-xl">
                <SelectValue placeholder="Choisir un client..." />
              </SelectTrigger>
              <SelectContent>
                {clients.map((c) => <SelectItem key={c.id} value={c.id}>{c.nom}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-xs font-bold text-ink-500 uppercase tracking-wide">Titre *</label>
            <Input className="mt-1 rounded-xl" required placeholder="QBR Q2 2026" value={form.titre} onChange={(e) => setForm({ ...form, titre: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-ink-500 uppercase tracking-wide">Date *</label>
              <Input className="mt-1 rounded-xl" type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-bold text-ink-500 uppercase tracking-wide">Lien document</label>
              <Input className="mt-1 rounded-xl" placeholder="https://..." value={form.lien} onChange={(e) => setForm({ ...form, lien: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="text-xs font-bold text-ink-500 uppercase tracking-wide">Notes</label>
            <Textarea className="mt-1 rounded-xl" rows={3} placeholder="Points clés abordés..." value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          <DialogFooter>
            <button type="button" className="btn-secondary" onClick={onClose}>Annuler</button>
            <button type="submit" className="btn-primary" disabled={!clientId || !form.titre}>
              <BarChart3 className="h-4 w-4" />
              Créer la QBR
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// ─── KPI Card ──────────────────────────────────────────────────────────────────

function KPICard({ emoji, title, value, sub, gradient }: {
  emoji: string; title: string; value: number | string; sub: string; gradient: string
}) {
  return (
    <motion.div whileHover={{ y: -3 }} className="glass-card rounded-3xl p-6 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-semibold text-ink-500">{title}</p>
          <p className="mt-1 font-display font-bold text-3xl text-ink-900">{value}</p>
          <p className="mt-1 text-xs text-ink-300 font-medium">{sub}</p>
        </div>
        <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-sm flex-shrink-0" style={{ background: gradient }}>
          {emoji}
        </div>
      </div>
    </motion.div>
  )
}

// ─── Dashboard ─────────────────────────────────────────────────────────────────

export default function Dashboard() {
  const { clients, addClient, updateClient } = useClients()
  const { addToast } = useAppToast()
  const [addOpen, setAddOpen]   = useState(false)
  const [qbrOpen, setQbrOpen]   = useState(false)

  const { progress } = useGamification(clients)
  const today = format(new Date(), "EEEE d MMMM yyyy", { locale: fr })

  const kpiRisque    = clients.filter((c) => c.santeActuelle === 'À risque').length
  const kpiChurnSoon = clients.filter((c) => joursAvantChurn(c) <= 30).length
  const kpiUpsell    = clients.reduce((acc, c) => acc + c.opportunitesUpsell.filter((u) => u.statut === 'en_cours').length, 0)
  const upsellMontant = useMemo(
    () => clients.reduce((acc, c) => acc + c.opportunitesUpsell.filter((u) => u.statut === 'en_cours').reduce((s, u) => s + u.montantEstime, 0), 0),
    [clients]
  )

  const sortedClients = useMemo(() => [...clients].sort((a, b) => {
    const santeOrder: Record<string, number> = { 'À risque': 0, 'À surveiller': 1, 'Bon': 2, 'Excellent': 3 }
    const diff = (santeOrder[a.santeActuelle] ?? 4) - (santeOrder[b.santeActuelle] ?? 4)
    return diff !== 0 ? diff : joursAvantChurn(a) - joursAvantChurn(b)
  }), [clients])

  const dashMood = useMemo(() => getDashboardMood(clients), [clients])
  const mission  = useMemo(() => getMissionClient(clients), [clients])

  const { current: xpCurrent, next: xpNext } = getLevelThreshold(progress.level)
  const xpProgress = xpNext > xpCurrent
    ? Math.min(100, ((progress.xp - xpCurrent) / (xpNext - xpCurrent)) * 100)
    : 100

  function handleCreateQBR(clientId: string, doc: Omit<QBRDocument, 'id'>) {
    const client = clients.find((c) => c.id === clientId)
    if (!client) return
    const newDoc: QBRDocument = { ...doc, id: `qbr-${Date.now()}` }
    updateClient(clientId, { qbrDocuments: [...(client.qbrDocuments ?? []), newDoc] })
    addToast(`QBR créée pour ${client.nom}`)
    setQbrOpen(false)
  }

  return (
    <div className="animate-fade-in space-y-6 pb-10">

      {/* ── Header ────────────────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-4">
          <JoyDrop mood={dashMood} size={80} animate />
          <div>
            <h1 className="font-display font-bold text-4xl text-ink-900">
              Hello, Ophélie 👋
            </h1>
            <p className="text-sm text-ink-300 capitalize mt-1">{today}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Link to="/catalogue/ateliers" className="btn-secondary">
            <BookOpen className="h-4 w-4" />
            Ateliers
          </Link>
          <Link to="/catalogue/kits" className="btn-secondary">
            <Package className="h-4 w-4" />
            Kits com.
          </Link>
          <button className="btn-secondary" onClick={() => setQbrOpen(true)}>
            <BarChart3 className="h-4 w-4" />
            Créer une QBR
          </button>
          <button className="btn-primary" onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" />
            Ajouter un client
          </button>
        </div>
      </div>

      {/* ── Niveau CSM + Mission du jour ──────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

        {/* Niveau CSM — 2/3 */}
        <div
          className="md:col-span-2 rounded-3xl border-2 border-white shadow-md p-6"
          style={{ background: 'linear-gradient(135deg, #FFE0E6 0%, #FFF3C4 50%, #FFF0F3 100%)' }}
        >
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shadow-md flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #FF6B8A 0%, #F5C844 100%)' }}>
              💎
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <p className="font-display font-bold text-xl text-ink-900">
                    {progress.levelName} · Niveau {progress.level}
                  </p>
                  <p className="text-sm text-ink-500 font-medium">{progress.xp} XP</p>
                </div>
                <span className="text-sm font-bold text-joy-pink-500 bg-white/70 rounded-full px-3 py-1">
                  🔥 Streak {progress.streakDays}j
                </span>
              </div>
              <div className="mt-3 h-3 bg-white/60 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${xpProgress}%` }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                  className="h-full rounded-full"
                  style={{ background: 'linear-gradient(135deg, #FF6B8A 0%, #F5C844 100%)' }}
                />
              </div>
              <p className="mt-1 text-xs text-ink-300 font-medium">
                {progress.xp - xpCurrent} / {xpNext - xpCurrent} XP vers niveau {progress.level + 1}
              </p>
            </div>
          </div>
        </div>

        {/* Mission du jour — 1/3 */}
        <div
          className="rounded-3xl border-2 border-white shadow-md p-6 flex flex-col justify-between"
          style={{ background: 'linear-gradient(135deg, #FFF3C4 0%, #FFE0E6 100%)' }}
        >
          <div>
            <span className="inline-block px-2.5 py-1 rounded-full text-xs font-bold bg-white/70 text-joy-pink-600 mb-2">
              🎯 Mission +50 XP
            </span>
            {mission ? (
              <p className="font-semibold text-ink-900 text-sm leading-snug">{mission.message}</p>
            ) : (
              <p className="font-semibold text-ink-900 text-sm">Tout est au top ! ✨</p>
            )}
          </div>
          {mission && (
            <Link to={`/client/${mission.clientId}`} className="btn-primary mt-4 self-start text-sm">
              C'est parti →
            </Link>
          )}
        </div>
      </div>

      {/* ── KPI Cards ─────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KPICard emoji="👥" title="Clients suivis"    value={clients.length} sub="clients actifs"
          gradient="linear-gradient(135deg, #BEE3F8 0%, #7FC8F2 100%)" />
        <KPICard emoji="🚨" title="Clients à risque"  value={kpiRisque}      sub="ping immédiat"
          gradient="linear-gradient(135deg, #FFE0E6 0%, #FF99B1 100%)" />
        <KPICard emoji="⏰" title="Churn notice < 30j" value={kpiChurnSoon}  sub="à prioriser"
          gradient="linear-gradient(135deg, #FFF3C4 0%, #FFD84D 100%)" />
        <KPICard emoji="📈" title="Upsell en cours"   value={kpiUpsell}      sub={`+${(upsellMontant / 1000).toFixed(0)}k€ en vue`}
          gradient="linear-gradient(135deg, #d1fae5 0%, #6ee7b7 100%)" />
      </div>

      {/* ── Liste clients ─────────────────────────────────────────────────────── */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-bold text-2xl text-ink-900">Mes clients ({clients.length})</h2>
          <Link to="/achievements" className="flex items-center gap-1.5 text-sm font-bold text-joy-pink-500 hover:text-joy-pink-600 transition-colors">
            <Trophy className="h-4 w-4" />
            {progress.unlockedBadges.length} badges
          </Link>
        </div>

        {clients.length === 0 ? (
          <div className="glass-card rounded-3xl p-16 text-center">
            <JoyDrop mood="neutre" size={80} animate />
            <p className="font-display font-bold text-xl text-ink-900 mt-4">Aucun client pour le moment</p>
            <p className="text-ink-500 mt-1">Commencez par ajouter votre premier client.</p>
            <button className="btn-primary mt-6" onClick={() => setAddOpen(true)}>
              <Plus className="h-4 w-4" />
              Ajouter un client
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {sortedClients.map((client, i) => (
              <motion.div key={client.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06, duration: 0.35 }}>
                <JoyClientCard client={client} />
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <AddClientModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSave={(data) => { addClient(data); addToast('Client ajouté avec succès'); setAddOpen(false) }}
      />

      <CreateQBRModal
        open={qbrOpen}
        onClose={() => setQbrOpen(false)}
        clients={clients}
        onSave={handleCreateQBR}
      />
    </div>
  )
}
