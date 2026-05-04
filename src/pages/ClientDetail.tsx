import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Building2, Users, Calendar, ExternalLink, Plus, Trash2, BarChart3, Eye, CalendarRange } from 'lucide-react'
import { useClients } from '../hooks/useClients'
import { useAppToast } from '../components/layout/Layout'
import { Card, CardContent } from '../components/ui/card'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { ChurnCountdown } from '../components/ui/churn-countdown'
import { NotesTab } from '../components/client/tabs/NotesTab'
import { RdvTab } from '../components/client/tabs/RdvTab'
import { SanteTab } from '../components/client/tabs/SanteTab'
import { KitsTab } from '../components/client/tabs/KitsTab'
import { AteliersTab } from '../components/client/tabs/AteliersTab'
import { UpsellTab } from '../components/client/tabs/UpsellTab'
import { ActionPlanTab } from '../components/client/tabs/ActionPlanTab'
import { RequestsTab } from '../components/client/tabs/RequestsTab'
import { ClientPlanning } from '../features/planning/ClientPlanning'
import { JoyDrop, mapHealthToMood } from '../components/JoyDrop'
import { PhasePill } from '../components/ui/PhasePill'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../components/ui/dialog'
import { Input } from '../components/ui/input'
import { Textarea } from '../components/ui/textarea'
import { formatDate } from '../lib/utils'
import type { Phase, NiveauSante, QBRDocument } from '../types'
import type { Celebration } from '../components/CelebrationOverlay'

const TEALE_BACKOFFICE_URL = 'https://app.teale.fr/backoffice'

const PHASES: Phase[] = ['Kickoff', 'Onboarding', 'Run', 'Renew']

const MOOD_SELECTOR: { mood: import('../components/JoyDrop').JoyMood; niveau: NiveauSante; label: string }[] = [
  { mood: 'excellent',  niveau: 'Excellent',   label: 'Excellent' },
  { mood: 'bon',        niveau: 'Bon',          label: 'Bon' },
  { mood: 'neutre',     niveau: 'Bon',          label: 'Neutre' },
  { mood: 'surveiller', niveau: 'À surveiller', label: 'À surveiller' },
  { mood: 'risque',     niveau: 'À risque',     label: 'À risque' },
]

// ─── Modal ajout QBR ────────────────────────────────────────────────────────────

function AddQBRModal({ open, onClose, onSave }: {
  open: boolean; onClose: () => void
  onSave: (doc: Omit<QBRDocument, 'id'>) => void
}) {
  const [form, setForm] = useState({
    titre: '',
    date:  new Date().toISOString().split('T')[0],
    lien:  '',
    notes: '',
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    onSave({ titre: form.titre, date: form.date, lien: form.lien || undefined, notes: form.notes || undefined })
    setForm({ titre: '', date: new Date().toISOString().split('T')[0], lien: '', notes: '' })
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display font-bold text-xl">Ajouter un document QBR</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-ink-500 uppercase tracking-wide">Titre *</label>
            <Input className="mt-1 rounded-xl" required placeholder="QBR Q2 2026" value={form.titre}
              onChange={(e) => setForm({ ...form, titre: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-ink-500 uppercase tracking-wide">Date *</label>
              <Input className="mt-1 rounded-xl" type="date" required value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-bold text-ink-500 uppercase tracking-wide">Lien document</label>
              <Input className="mt-1 rounded-xl" placeholder="https://..." value={form.lien}
                onChange={(e) => setForm({ ...form, lien: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="text-xs font-bold text-ink-500 uppercase tracking-wide">Notes</label>
            <Textarea className="mt-1 rounded-xl" rows={3} placeholder="Points clés abordés..."
              value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          <DialogFooter>
            <button type="button" className="btn-secondary" onClick={onClose}>Annuler</button>
            <button type="submit" className="btn-primary" disabled={!form.titre}>
              <BarChart3 className="h-4 w-4" />
              Ajouter
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// ─── Historique QBR ─────────────────────────────────────────────────────────────

function QBRHistory({ docs, onAdd, onDelete }: {
  docs: QBRDocument[]
  onAdd: (doc: Omit<QBRDocument, 'id'>) => void
  onDelete: (id: string) => void
}) {
  const [open, setOpen] = useState(false)
  const sorted = [...docs].sort((a, b) => b.date.localeCompare(a.date))

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm font-medium text-ink-500">{docs.length} QBR{docs.length !== 1 ? 's' : ''} archivée{docs.length !== 1 ? 's' : ''}</p>
        <button className="btn-primary text-sm" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" />
          Ajouter une QBR
        </button>
      </div>

      {sorted.length === 0 ? (
        <div className="flex flex-col items-center py-10 text-center text-ink-300">
          <BarChart3 className="h-8 w-8 mb-2 opacity-40" />
          <p className="text-sm">Aucune QBR archivée.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sorted.map((doc) => (
            <div key={doc.id} className="group flex items-start gap-3 rounded-2xl border border-white/60 bg-white/40 p-4 hover:bg-white/60 transition-all">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0"
                style={{ background: 'var(--teale-gradient-soft)' }}>
                📊
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm text-ink-900">{doc.titre}</p>
                <p className="text-xs text-ink-300 mt-0.5">{formatDate(doc.date)}</p>
                {doc.notes && (
                  <p className="mt-2 text-sm text-ink-500 bg-white/60 rounded-xl p-2.5 leading-relaxed">{doc.notes}</p>
                )}
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {doc.lien && (
                  <a href={doc.lien} target="_blank" rel="noopener noreferrer"
                    className="p-1.5 rounded-xl hover:bg-cream text-ink-muted hover:text-[#1A2433] transition-colors">
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
                <button onClick={() => onDelete(doc.id)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-xl hover:bg-red-50 text-ink-300 hover:text-red-500">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <AddQBRModal open={open} onClose={() => setOpen(false)} onSave={(doc) => { onAdd(doc); setOpen(false) }} />
    </div>
  )
}

// ─── Page principale ────────────────────────────────────────────────────────────

export default function ClientDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { addToast, celebrate } = useAppToast()
  const {
    getClient, updateClient,
    addNote, deleteNote,
    addRdv, addKit, deleteKit,
    addAtelier,
    addSante,
    addUpsell, updateUpsell, deleteUpsell,
    addActionPlanItem, updateActionPlanItem, deleteActionPlanItem,
    updateAtelierRequest, deleteAtelierRequest,
  } = useClients()

  const client = getClient(id ?? '')

  if (!client) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <JoyDrop mood="surveiller" size={80} animate />
        <p className="font-display font-bold text-xl text-ink-900 mt-4">Client introuvable</p>
        <button className="btn-primary mt-6" onClick={() => navigate('/')}>
          <ArrowLeft className="h-4 w-4" />
          Retour au dashboard
        </button>
      </div>
    )
  }

  function handleMoodSelect(niveau: NiveauSante) {
    const previous = client!.santeActuelle
    const isRecovery = previous === 'À risque' && (niveau === 'Bon' || niveau === 'Excellent')
    addSante(client!.id, {
      date: new Date().toISOString().split('T')[0],
      niveau,
      commentaire: 'Mise à jour via sélecteur d\'humeur',
    })
    addToast(`Santé mise à jour : ${niveau}`)
    if (isRecovery) {
      celebrate({ id: Math.random().toString(36).slice(2), type: 'recovery', message: `💖 ${client!.nom} va beaucoup mieux !`, xp: 50 } as Celebration)
    }
  }

  function handleAddQBR(doc: Omit<QBRDocument, 'id'>) {
    const newDoc: QBRDocument = { ...doc, id: `qbr-${Date.now()}` }
    updateClient(client!.id, { qbrDocuments: [...(client!.qbrDocuments ?? []), newDoc] })
    addToast('QBR ajoutée')
  }

  function handleDeleteQBR(docId: string) {
    updateClient(client!.id, { qbrDocuments: (client!.qbrDocuments ?? []).filter((d) => d.id !== docId) })
    addToast('QBR supprimée', 'info')
  }

  const mood = mapHealthToMood(client.santeActuelle)

  return (
    <div className="animate-fade-in space-y-6 pb-10">

      {/* Breadcrumb */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm text-ink-muted font-medium">
          <Link to="/" className="hover:text-[#1A2433] transition-colors">Dashboard</Link>
          <span>/</span>
          <span className="text-[#1A2433]">{client.nom}</span>
        </div>
        <div className="flex items-center gap-2">
          {/* Bouton planning trimestriel */}
          <Link
            to={`/clients/${client.id}/planning`}
            className="btn-secondary text-sm"
          >
            <CalendarRange className="h-4 w-4" />
            Planning thématique
          </Link>
          {/* Bouton vue portail client */}
          <a
            href={`/portail/${client.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary text-sm"
          >
            <Eye className="h-4 w-4" />
            Voir le portail client
          </a>
          {/* Bouton backoffice */}
          <a
            href={`${TEALE_BACKOFFICE_URL}?client=${encodeURIComponent(client.nom)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary text-sm"
          >
            <ExternalLink className="h-4 w-4" />
            Backoffice Teale
          </a>
        </div>
      </div>

      {/* Header client */}
      <div className="bg-white border border-teale-border rounded-teale p-6">
        <div className="flex items-start gap-6 flex-wrap">
          <div
            className="w-[120px] h-[120px] rounded-[22px] grid place-items-center text-5xl shrink-0"
            style={{ background: 'var(--teale-gradient-soft)' }}
          >
            <JoyDrop mood={mood} size={96} animate />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap mb-2">
              <h1 className="font-display font-semibold text-[28px] tracking-[-0.01em] text-[#1A2433]">{client.nom}</h1>
              <PhasePill phase={client.phaseActuelle} />
            </div>
            <div className="flex items-center gap-4 text-sm text-ink-soft font-medium flex-wrap">
              <span className="flex items-center gap-1.5"><Building2 className="h-4 w-4" />{client.secteur}</span>
              <span className="flex items-center gap-1.5"><Users className="h-4 w-4" />{client.nbCollaborateurs.toLocaleString('fr-FR')} collaborateurs</span>
              <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4" />{formatDate(client.dateDebutContrat)} → {formatDate(client.dateFinContrat)}</span>
            </div>

            {/* Sélecteur humeur */}
            <div className="mt-4">
              <p className="text-[10px] font-bold text-ink-muted uppercase tracking-[0.08em] mb-2">Comment va ton client aujourd'hui ?</p>
              <div className="flex items-center gap-2 flex-wrap">
                {MOOD_SELECTOR.map(({ mood: m, niveau, label }) => (
                  <button key={m} onClick={() => handleMoodSelect(niveau)}
                    className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all hover:scale-105 border
                      ${client.santeActuelle === niveau ? 'bg-cream border-[#1A2433]' : 'border-transparent hover:bg-cream'}`}>
                    <JoyDrop mood={m} size={36} animate={false} />
                    <span className="text-[10px] font-semibold text-ink-soft">{label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Actions droite */}
          <div className="flex flex-col items-end gap-3 shrink-0">
            <ChurnCountdown client={client} />
            <div className="flex items-center gap-2">
              <span className="text-xs text-ink-muted font-medium">Phase :</span>
              <Select value={client.phaseActuelle} onValueChange={(v) => { updateClient(client.id, { phaseActuelle: v as Phase }); addToast(`Phase : ${v}`) }}>
                <SelectTrigger className="h-8 w-36 text-xs rounded-full"><SelectValue /></SelectTrigger>
                <SelectContent>{PHASES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </div>

      {/* Onglets */}
      <Tabs defaultValue={client.phaseActuelle.toLowerCase()}>
        <TabsList className="mb-2 bg-white border border-teale-border rounded-full p-1 flex-wrap h-auto gap-1">
          <TabsTrigger value="kickoff"    className="rounded-full data-[state=active]:bg-[#1A2433] data-[state=active]:text-white">🚀 Kickoff</TabsTrigger>
          <TabsTrigger value="onboarding" className="rounded-full data-[state=active]:bg-[#1A2433] data-[state=active]:text-white">🌱 Onboarding</TabsTrigger>
          <TabsTrigger value="run"        className="rounded-full data-[state=active]:bg-[#1A2433] data-[state=active]:text-white">⚡ Run</TabsTrigger>
          <TabsTrigger value="renew"      className="rounded-full data-[state=active]:bg-[#1A2433] data-[state=active]:text-white">♻️ Renew</TabsTrigger>
          <TabsTrigger value="qbr"        className="rounded-full data-[state=active]:bg-[#1A2433] data-[state=active]:text-white">📊 QBR</TabsTrigger>
          <Link
            to={`/clients/${client.id}/planning`}
            className="inline-flex items-center justify-center whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium text-ink-soft hover:text-[#1A2433] transition-colors"
          >
            📅 Planning →
          </Link>
          <TabsTrigger value="demandes"   className="rounded-full data-[state=active]:bg-[#1A2433] data-[state=active]:text-white">
            ✉️ Demandes
            {(client.atelierRequests ?? []).filter((r) => r.statut === 'demandé').length > 0 && (
              <span className="ml-1.5 inline-flex items-center justify-center min-w-[18px] h-[18px] rounded-full bg-status-risk text-white text-[10px] font-bold px-1">
                {(client.atelierRequests ?? []).filter((r) => r.statut === 'demandé').length}
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        {/* Onglets par phase */}
        {(['Kickoff', 'Onboarding', 'Run', 'Renew'] as Phase[]).map((phase) => (
          <TabsContent key={phase} value={phase.toLowerCase()}>
            {/* Planning thématique trimestriel — uniquement en phase Run */}
            {phase === 'Run' && (
              <Card className="rounded-teale border-teale-border bg-white shadow-sm mb-6">
                <CardContent className="p-5">
                  <div className="mb-4">
                    <h3 className="font-display font-bold text-base flex items-center gap-2">
                      <CalendarRange className="h-4 w-4 text-[#1A2433]" />
                      Planning thématique trimestriel
                    </h3>
                    <p className="text-[12.5px] text-ink-muted mt-0.5">
                      Roadmap annuelle des thématiques, communications et ateliers programmés pour ce client.
                    </p>
                  </div>
                  <ClientPlanning clientId={client.id} variant="embedded" />
                </CardContent>
              </Card>
            )}

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

              <Card className="rounded-teale border-teale-border bg-white shadow-sm xl:col-span-2">
                <CardContent className="p-5">
                  <h3 className="font-display font-bold text-base mb-4 flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#1A2433]" />Plan d'action
                  </h3>
                  <ActionPlanTab
                    items={(client.actionPlan ?? []).filter((a) => a.phase === phase)}
                    phase={phase}
                    onAdd={(item) => { addActionPlanItem(client.id, { ...item, phase }); addToast('Action ajoutée') }}
                    onUpdate={(id, data) => { updateActionPlanItem(client.id, id, data); addToast('Action mise à jour') }}
                    onDelete={(id) => { deleteActionPlanItem(client.id, id); addToast('Action supprimée', 'info') }}
                  />
                </CardContent>
              </Card>

              <Card className="rounded-teale border-teale-border bg-white shadow-sm">
                <CardContent className="p-5">
                  <h3 className="font-display font-bold text-base mb-4 flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-sky-400" />RDV
                  </h3>
                  <RdvTab
                    client={{ ...client, rdv: client.rdv.filter((r) => r.phase === phase) }}
                    onAddRdv={(rdv) => { addRdv(client.id, { ...rdv, phase }); addToast('RDV enregistré') }}
                  />
                </CardContent>
              </Card>

              <Card className="rounded-teale border-teale-border bg-white shadow-sm">
                <CardContent className="p-5">
                  <h3 className="font-display font-bold text-base mb-4 flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />Notes
                  </h3>
                  <NotesTab
                    client={{ ...client, notes: client.notes.filter((n) => n.phase === phase) }}
                    onAddNote={(note) => { addNote(client.id, { ...note, phase }); addToast('Note ajoutée') }}
                    onDeleteNote={(noteId) => { deleteNote(client.id, noteId); addToast('Note supprimée', 'info') }}
                  />
                </CardContent>
              </Card>

              <Card className="rounded-teale border-teale-border bg-white shadow-sm">
                <CardContent className="p-5">
                  <h3 className="font-display font-bold text-base mb-4 flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-violet-400" />Kits de communication
                  </h3>
                  <KitsTab
                    client={{ ...client, kitsPartages: client.kitsPartages.filter((k) => k.phase === phase) }}
                    onAddKit={(kit) => { addKit(client.id, { ...kit, phase }); addToast('Kit ajouté') }}
                    onDeleteKit={(kitId) => { deleteKit(client.id, kitId); addToast('Kit retiré', 'info') }}
                  />
                </CardContent>
              </Card>

              <Card className="rounded-teale border-teale-border bg-white shadow-sm">
                <CardContent className="p-5">
                  <h3 className="font-display font-bold text-base mb-4 flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />Ateliers collaborateurs
                  </h3>
                  <AteliersTab
                    client={{ ...client, ateliers: client.ateliers.filter((a) => a.phase === phase) }}
                    onAddAtelier={(atelier) => { addAtelier(client.id, { ...atelier, phase }); addToast('Atelier ajouté') }}
                  />
                </CardContent>
              </Card>

              <Card className="rounded-teale border-teale-border bg-white shadow-sm xl:col-span-2">
                <CardContent className="p-5">
                  <h3 className="font-display font-bold text-base mb-4 flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-400" />État de santé
                  </h3>
                  <SanteTab
                    client={client}
                    onAddSante={(sante) => { addSante(client.id, sante); addToast('État de santé enregistré') }}
                  />
                </CardContent>
              </Card>

              <Card className="rounded-teale border-teale-border bg-white shadow-sm xl:col-span-2">
                <CardContent className="p-5">
                  <h3 className="font-display font-bold text-base mb-4 flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-indigo-400" />Opportunités d'upsell
                  </h3>
                  <UpsellTab
                    client={client}
                    onAddUpsell={(u) => { addUpsell(client.id, u); addToast('Opportunité créée') }}
                    onUpdateUpsell={(uid, data) => {
                      const prev = client.opportunitesUpsell.find((u) => u.id === uid)
                      updateUpsell(client.id, uid, data)
                      if (data.statut === 'gagné' && prev?.statut !== 'gagné') {
                        celebrate({ id: Math.random().toString(36).slice(2), type: 'upsell', message: `🎉 Upsell validé, tu cartonnes !`, xp: 100 } as Celebration)
                      }
                      addToast('Opportunité mise à jour')
                    }}
                    onDeleteUpsell={(uid) => { deleteUpsell(client.id, uid); addToast('Opportunité supprimée', 'info') }}
                  />
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        ))}

        {/* Onglet QBR */}
        <TabsContent value="qbr">
          <Card className="rounded-teale border-teale-border bg-white shadow-sm">
            <CardContent className="p-6">
              <h3 className="font-display font-bold text-xl mb-6 flex items-center gap-2">
                <span className="text-2xl">📊</span>
                Historique des QBR
              </h3>
              <QBRHistory
                docs={client.qbrDocuments ?? []}
                onAdd={handleAddQBR}
                onDelete={handleDeleteQBR}
              />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Onglet Demandes */}
        <TabsContent value="demandes">
          <Card className="rounded-teale border-teale-border bg-white shadow-sm">
            <CardContent className="p-6">
              <div className="mb-6">
                <h3 className="font-display font-bold text-xl flex items-center gap-2">
                  <span className="text-2xl">✉️</span>
                  Demandes du client
                </h3>
                <p className="text-[12.5px] text-ink-muted mt-1">
                  Requêtes envoyées par le client depuis son portail (à différencier des Tâches CSM).
                </p>
              </div>
              <RequestsTab
                requests={client.atelierRequests ?? []}
                onUpdate={(id, data) => { updateAtelierRequest(client.id, id, data); addToast('Demande mise à jour') }}
                onDelete={(id) => { deleteAtelierRequest(client.id, id); addToast('Demande supprimée', 'info') }}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
