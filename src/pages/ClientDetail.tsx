import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Building2, Users, Calendar, ExternalLink, Plus, Trash2, BarChart3, Eye, CalendarRange, Pencil } from 'lucide-react'
import { useClients } from '../hooks/useClients'
import { useAppToast } from '../components/layout/Layout'
import { Card, CardContent } from '../components/ui/card'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { ChurnCountdown } from '../components/ui/churn-countdown'
import { RequestsTab } from '../components/client/tabs/RequestsTab'
import { ClientChatPanel } from '../features/chat/ClientChatPanel'
import { useUnreadCountFor } from '../features/chat/useClientChat'
import { ClientPlanning } from '../features/planning/ClientPlanning'
import { PhasePill } from '../components/ui/PhasePill'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../components/ui/dialog'
import { Input } from '../components/ui/input'
import { Textarea } from '../components/ui/textarea'
import { ClientLogo } from '../components/client-display/ClientLogo'
import { FinancialBanner } from '../components/client-display/FinancialBanner'
import { ProductsBanner } from '../components/client-display/ProductsBanner'
import { ContactsRow } from '../components/client-display/ContactsRow'
import { EditClientDataDialog } from '../components/client-display/EditClientDataDialog'
import { formatDate } from '../lib/utils'
import type { Phase, Client, QBRDocument } from '../types'

const TEALE_BACKOFFICE_URL = 'https://backoffice.prod.teale.int/companies'

const PHASES: Phase[] = ['Kickoff', 'Onboarding', 'Run', 'Renew']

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
  const { addToast } = useAppToast()
  const {
    getClient, updateClient,
    updateAtelierRequest, deleteAtelierRequest,
  } = useClients()

  const [editOpen, setEditOpen] = useState(false)
  const unreadChatCount = useUnreadCountFor(id ?? '', 'csm')

  const client = getClient(id ?? '')

  if (!client) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <p className="font-display font-bold text-xl text-ink-900 mt-4">Client introuvable</p>
        <button className="teale-btn mt-6" onClick={() => navigate('/')}>
          <ArrowLeft className="h-4 w-4" />
          Retour au dashboard
        </button>
      </div>
    )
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

  function handleSaveClientData(patch: Partial<Client>) {
    updateClient(client!.id, patch)
    addToast('Informations mises à jour')
    setEditOpen(false)
  }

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
            href={`/portail/${client.id}/ateliers`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary text-sm"
          >
            <Eye className="h-4 w-4" />
            Voir l'espace client →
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

      {/* ── Carte client unifiée (mêmes infos que sur le dashboard) ─────── */}
      <article className="bg-white border border-teale-border rounded-teale overflow-hidden">
        {/* Header */}
        <div className="grid grid-cols-[auto_1fr_auto] gap-5 items-center px-6 py-5 border-b border-teale-border">
          <ClientLogo client={client} size={72} />

          <div className="min-w-0">
            <div className="flex items-center gap-3 flex-wrap mb-1.5">
              <h1 className="font-display font-semibold text-[26px] tracking-[-0.01em] text-[#1A2433] leading-tight">
                {client.nom}
              </h1>
              <PhasePill phase={client.phaseActuelle} />
            </div>
            <div className="flex items-center gap-4 text-sm text-ink-soft font-medium flex-wrap">
              <span className="flex items-center gap-1.5"><Building2 className="h-4 w-4" />{client.secteur}</span>
              <span className="flex items-center gap-1.5"><Users className="h-4 w-4" />{client.nbCollaborateurs.toLocaleString('fr-FR')} collaborateurs</span>
              <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4" />{formatDate(client.dateDebutContrat)} → {formatDate(client.dateFinContrat)}</span>
            </div>
          </div>

          <div className="flex flex-col items-end gap-2.5 shrink-0">
            <ChurnCountdown client={client} />
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="teale-btn"
                onClick={() => setEditOpen(true)}
                aria-label="Modifier les informations"
              >
                <Pencil className="h-3.5 w-3.5" />
                Modifier
              </button>
              <Select value={client.phaseActuelle} onValueChange={(v) => { updateClient(client.id, { phaseActuelle: v as Phase }); addToast(`Phase : ${v}`) }}>
                <SelectTrigger className="h-8 w-36 text-xs rounded-full"><SelectValue /></SelectTrigger>
                <SelectContent>{PHASES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Bandeau financier */}
        <FinancialBanner client={client} variant="full" />

        {/* Bandeau Produits */}
        <ProductsBanner client={client} />

        {/* Contacts */}
        <ContactsRow contacts={(client.contacts ?? []).slice(0, 3)} />
      </article>

      {/* Modale d'édition */}
      <EditClientDataDialog
        open={editOpen}
        client={client}
        onClose={() => setEditOpen(false)}
        onSave={handleSaveClientData}
      />

      {/* Onglets */}
      <Tabs defaultValue="planning">
        <TabsList className="mb-2 bg-white border border-teale-border rounded-full p-1 flex-wrap h-auto gap-1">
          <TabsTrigger value="planning" className="rounded-full data-[state=active]:bg-[#1A2433] data-[state=active]:text-white">
            📅 Planning
          </TabsTrigger>
          <TabsTrigger value="qbr" className="rounded-full data-[state=active]:bg-[#1A2433] data-[state=active]:text-white">
            📊 QBR
          </TabsTrigger>
          <TabsTrigger value="demandes" className="rounded-full data-[state=active]:bg-[#1A2433] data-[state=active]:text-white">
            ✉️ Demandes
            {(client.atelierRequests ?? []).filter((r) => r.statut === 'demandé').length > 0 && (
              <span className="ml-1.5 inline-flex items-center justify-center min-w-[18px] h-[18px] rounded-full bg-status-risk text-white text-[10px] font-bold px-1">
                {(client.atelierRequests ?? []).filter((r) => r.statut === 'demandé').length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="messages" className="rounded-full data-[state=active]:bg-[#1A2433] data-[state=active]:text-white">
            💬 Messages
            {unreadChatCount > 0 && (
              <span className="ml-1.5 inline-flex items-center justify-center min-w-[18px] h-[18px] rounded-full bg-status-risk text-white text-[10px] font-bold px-1">
                {unreadChatCount}
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        {/* Onglet Planning */}
        <TabsContent value="planning">
          <Card className="rounded-teale border-teale-border bg-white shadow-sm">
            <CardContent className="p-5">
              <div className="mb-4">
                <h3 className="font-display font-bold text-base flex items-center gap-2">
                  <CalendarRange className="h-4 w-4 text-[#1A2433]" />
                  Planning thématique trimestriel
                </h3>
                <p className="text-[12.5px] text-ink-muted mt-0.5">
                  Roadmap annuelle : thématiques, communications, ateliers et mesures programmés pour ce client.
                </p>
              </div>
              <ClientPlanning clientId={client.id} variant="embedded" />
            </CardContent>
          </Card>
        </TabsContent>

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

        {/* Onglet Messages */}
        <TabsContent value="messages">
          <div className="mb-3">
            <h3 className="font-display font-bold text-xl flex items-center gap-2">
              <span className="text-2xl">💬</span>
              Messagerie
            </h3>
            <p className="text-[12.5px] text-ink-muted mt-1">
              Conversation directe avec le contact référent du client. Le client voit ces messages dans son portail.
            </p>
          </div>
          <ClientChatPanel client={client} viewMode="csm" />
        </TabsContent>
      </Tabs>
    </div>
  )
}
