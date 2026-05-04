import { useState, useMemo } from 'react'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import { useClients } from '../hooks/useClients'
import { useTasks } from '../hooks/useTasks'
import { useAppToast } from '../components/layout/Layout'
import { joursAvantChurn } from '../lib/utils'
import { AddClientModal } from '../components/modals/AddClientModal'
import { Topbar } from '../components/dashboard/Topbar'
import { KpiGrid } from '../components/dashboard/KpiGrid'
import { ClientTabs, type ClientTabId } from '../components/dashboard/ClientTabs'
import { ClientCard } from '../components/dashboard/ClientCard'
import { TasksPanel } from '../components/dashboard/TasksPanel'
import { MiniMission } from '../components/dashboard/MiniMission'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../components/ui/dialog'
import { Input } from '../components/ui/input'
import { Textarea } from '../components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import type { Client, QBRDocument } from '../types'

// =============================================================================
// Modal QBR (logique inchangée — uniquement style cohérent avec le redesign)
// =============================================================================

function CreateQBRModal({
  open,
  onClose,
  clients,
  onSave,
}: {
  open: boolean
  onClose: () => void
  clients: Client[]
  onSave: (clientId: string, doc: Omit<QBRDocument, 'id'>) => void
}) {
  const [clientId, setClientId] = useState('')
  const [form, setForm] = useState({
    titre: '',
    date: new Date().toISOString().split('T')[0],
    lien: '',
    notes: '',
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!clientId) return
    onSave(clientId, {
      titre: form.titre,
      date: form.date,
      lien: form.lien || undefined,
      notes: form.notes || undefined,
    })
    setForm({ titre: '', date: new Date().toISOString().split('T')[0], lien: '', notes: '' })
    setClientId('')
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display font-semibold text-xl">Créer une QBR</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-ink-soft uppercase tracking-wide">Client *</label>
            <Select value={clientId} onValueChange={setClientId}>
              <SelectTrigger className="mt-1 rounded-xl">
                <SelectValue placeholder="Choisir un client..." />
              </SelectTrigger>
              <SelectContent>
                {clients.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.nom}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-xs font-bold text-ink-soft uppercase tracking-wide">Titre *</label>
            <Input
              className="mt-1 rounded-xl"
              required
              placeholder="QBR Q2 2026"
              value={form.titre}
              onChange={(e) => setForm({ ...form, titre: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-ink-soft uppercase tracking-wide">Date *</label>
              <Input
                className="mt-1 rounded-xl"
                type="date"
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-bold text-ink-soft uppercase tracking-wide">Lien document</label>
              <Input
                className="mt-1 rounded-xl"
                placeholder="https://..."
                value={form.lien}
                onChange={(e) => setForm({ ...form, lien: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-bold text-ink-soft uppercase tracking-wide">Notes</label>
            <Textarea
              className="mt-1 rounded-xl"
              rows={3}
              placeholder="Points clés abordés..."
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>
          <DialogFooter>
            <button type="button" className="teale-btn" onClick={onClose}>
              Annuler
            </button>
            <button type="submit" className="teale-btn teale-btn-primary" disabled={!clientId || !form.titre}>
              Créer la QBR
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// =============================================================================
// Dashboard
// =============================================================================

function getMission(clients: Client[]): { text: string; clientId: string } | null {
  const riskClient = clients.find((c) => c.santeActuelle === 'À risque')
  if (riskClient) {
    return { text: `Contacter ${riskClient.nom} avant la fin de la semaine`, clientId: riskClient.id }
  }
  const sorted = [...clients].sort((a, b) => {
    const lastA = a.notes.length ? a.notes[a.notes.length - 1].date : '2000-01-01'
    const lastB = b.notes.length ? b.notes[b.notes.length - 1].date : '2000-01-01'
    return lastA.localeCompare(lastB)
  })
  const target = sorted[0]
  if (target) return { text: `Loguer une note sur ${target.nom}`, clientId: target.id }
  return null
}

export default function Dashboard() {
  const { clients, addClient, updateClient } = useClients()
  const { tasks } = useTasks()
  const { addToast } = useAppToast()
  const [addOpen, setAddOpen] = useState(false)
  const [qbrOpen, setQbrOpen] = useState(false)
  const [tab, setTab] = useState<ClientTabId>('all')

  const today = format(new Date(), "EEEE d MMMM yyyy", { locale: fr })

  // ── KPI ────────────────────────────────────────────────────────────────────
  const kpiRisque = clients.filter((c) => c.santeActuelle === 'À risque').length
  const kpiChurnSoon = clients.filter((c) => joursAvantChurn(c) <= 30).length
  const kpiUpsell = clients.reduce(
    (acc, c) => acc + c.opportunitesUpsell.filter((u) => u.statut === 'en_cours').length,
    0
  )
  const upsellAmountK = useMemo(
    () =>
      Math.round(
        clients.reduce(
          (acc, c) =>
            acc +
            c.opportunitesUpsell
              .filter((u) => u.statut === 'en_cours')
              .reduce((s, u) => s + u.montantEstime, 0),
          0
        ) / 1000
      ),
    [clients]
  )

  // ── Tri & filtre clients ───────────────────────────────────────────────────
  const sortedClients = useMemo(
    () =>
      [...clients].sort((a, b) => {
        const order: Record<string, number> = { 'À risque': 0, 'À surveiller': 1, Bon: 2, Excellent: 3 }
        const diff = (order[a.santeActuelle] ?? 4) - (order[b.santeActuelle] ?? 4)
        return diff !== 0 ? diff : joursAvantChurn(a) - joursAvantChurn(b)
      }),
    [clients]
  )

  const counts = useMemo(() => {
    const all = clients.length
    const priority = clients.filter(
      (c) => c.santeActuelle === 'À risque' || c.santeActuelle === 'À surveiller'
    ).length
    const upsell = clients.filter((c) =>
      c.opportunitesUpsell.some((u) => u.statut === 'en_cours')
    ).length
    const renewing = clients.filter((c) => joursAvantChurn(c) <= 90).length
    return { all, priority, upsell, renewing }
  }, [clients])

  const filteredClients = useMemo(() => {
    switch (tab) {
      case 'priority':
        return sortedClients.filter(
          (c) => c.santeActuelle === 'À risque' || c.santeActuelle === 'À surveiller'
        )
      case 'upsell':
        return sortedClients.filter((c) =>
          c.opportunitesUpsell.some((u) => u.statut === 'en_cours')
        )
      case 'renewing':
        return sortedClients.filter((c) => joursAvantChurn(c) <= 90)
      case 'all':
      default:
        return sortedClients
    }
  }, [tab, sortedClients])

  // ── Mission ────────────────────────────────────────────────────────────────
  const mission = useMemo(() => getMission(clients), [clients])
  const openTasksCount = tasks.filter((t) => t.status !== 'done').length

  function handleCreateQBR(clientId: string, doc: Omit<QBRDocument, 'id'>) {
    const client = clients.find((c) => c.id === clientId)
    if (!client) return
    const newDoc: QBRDocument = { ...doc, id: `qbr-${Date.now()}` }
    updateClient(clientId, { qbrDocuments: [...(client.qbrDocuments ?? []), newDoc] })
    addToast(`QBR créée pour ${client.nom}`)
    setQbrOpen(false)
  }

  return (
    <div className="animate-fade-in pb-10 max-w-[1480px]">
      {/* ── Topbar ─────────────────────────────────────────────────────────── */}
      <Topbar
        firstName="Ophélie"
        dateLabel={today}
        tasksCount={openTasksCount}
        actions={
          <>
            <button type="button" className="teale-btn" onClick={() => setQbrOpen(true)}>
              Créer une QBR
            </button>
            <button type="button" className="teale-btn">
              Atelier
            </button>
            <button type="button" className="teale-btn teale-btn-primary" onClick={() => setAddOpen(true)}>
              + Ajouter un client
            </button>
          </>
        }
      />

      {/* ── KPI ────────────────────────────────────────────────────────────── */}
      <KpiGrid
        total={clients.length}
        atRisk={kpiRisque}
        churnSoon={kpiChurnSoon}
        upsellCount={kpiUpsell}
        upsellAmountK={upsellAmountK}
      />

      {/* ── Grille principale 60/40 ───────────────────────────────────────── */}
      <div className="grid grid-cols-1 [@media(min-width:1100px)]:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] gap-5 mb-6">
        {/* ── Colonne gauche : comptes ─────────────────────────────────────── */}
        <section>
          <div className="flex items-center justify-between mb-3.5">
            <h2 className="font-display font-semibold text-[20px] tracking-[-0.01em] flex items-center gap-2.5 text-[#1A2433]">
              Mes comptes
              <span className="text-ink-muted font-normal font-sans text-sm">· {clients.length}</span>
            </h2>
            <a href="/clients" className="text-ink-soft text-[12.5px] font-medium hover:text-[#1A2433]">
              Voir tous les clients →
            </a>
          </div>

          <ClientTabs
            tabs={[
              { id: 'all', label: 'Tous', count: counts.all },
              { id: 'priority', label: 'Prioritaires', count: counts.priority },
              { id: 'upsell', label: 'Avec upsell', count: counts.upsell },
              { id: 'renewing', label: 'À renouveler', count: counts.renewing },
            ]}
            active={tab}
            onChange={setTab}
          />

          {filteredClients.length === 0 ? (
            <div className="bg-white border border-teale-border rounded-teale p-10 text-center">
              <p className="font-display font-semibold text-lg text-[#1A2433]">Aucun client dans cette vue</p>
              <p className="text-ink-muted text-sm mt-1">Essayez un autre filtre.</p>
            </div>
          ) : (
            filteredClients.map((client) => <ClientCard key={client.id} client={client} />)
          )}
        </section>

        {/* ── Colonne droite : tâches + mission ────────────────────────────── */}
        <aside className="flex flex-col gap-4">
          <TasksPanel />
          {mission && (
            <MiniMission text={mission.text} xp={50} to={`/client/${mission.clientId}`} />
          )}
        </aside>
      </div>

      {/* ── Modals ─────────────────────────────────────────────────────────── */}
      <AddClientModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSave={(data) => {
          addClient(data)
          addToast('Client ajouté avec succès')
          setAddOpen(false)
        }}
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
