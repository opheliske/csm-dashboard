import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { MoreHorizontal, Pencil, Archive, ArchiveRestore, Trash2 } from 'lucide-react'
import { cn } from '../../lib/utils'
import { useClients } from '../../hooks/useClients'
import { useAppToast } from '../layout/Layout'
import type { Client } from '../../types'
import {
  getCardStatus,
  getMetaItems,
  getChurnNoticeLabel,
  getPastActions,
  getUpcomingActions,
  getUpsellDisplay,
  type ActionItem,
} from '../../lib/clientPresentation'
import { ClientLogo } from '../client-display/ClientLogo'
import { FinancialBanner } from '../client-display/FinancialBanner'
import { ProductsBanner } from '../client-display/ProductsBanner'
import { ContactsRow } from '../client-display/ContactsRow'
import { EditClientDataDialog } from '../client-display/EditClientDataDialog'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog'

// =============================================================================
// ClientCard — carte enrichie d'un compte client (Phase 2)
// Zones empilées : header (logo + nom + pills + CTA)
//                  ↓ bandeau financier (4 cellules)
//                  ↓ bandeau produits (formule + modules)
//                  ↓ bandeau upsell (conditionnel)
//                  ↓ bloc contacts (3 cellules)
//                  ↓ timeline 2 colonnes
// =============================================================================

interface ClientCardProps {
  client: Client
}

const CHURN_TONE_CLASS: Record<'risk' | 'notice' | 'muted', string> = {
  risk:   'text-status-risk font-semibold',
  notice: 'text-status-notice font-semibold',
  muted:  'text-ink-muted',
}

export function ClientCard({ client }: ClientCardProps) {
  const { updateClient, archiveClient, unarchiveClient, deleteClient } = useClients()
  const { addToast } = useAppToast()
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const status = getCardStatus(client)
  const meta = getMetaItems(client)
  const churn = getChurnNoticeLabel(client)
  const pastActions = getPastActions(client)
  const upcomingActions = getUpcomingActions(client)
  const upsell = getUpsellDisplay(client)
  const contacts = (client.contacts ?? []).slice(0, 3)
  const isArchived = Boolean(client.archivedAt)

  // Close menu on outside click
  useEffect(() => {
    if (!menuOpen) return
    function handler(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [menuOpen])

  function handleSave(patch: Partial<Client>) {
    updateClient(client.id, patch)
    addToast('Client mis à jour')
    setEditOpen(false)
  }

  function handleArchive() {
    archiveClient(client.id)
    addToast(`${client.nom} archivé`, 'info')
    setMenuOpen(false)
  }

  function handleUnarchive() {
    unarchiveClient(client.id)
    addToast(`${client.nom} restauré`)
    setMenuOpen(false)
  }

  function handleConfirmDelete() {
    deleteClient(client.id)
    addToast(`${client.nom} supprimé`, 'info')
    setDeleteOpen(false)
  }

  return (
    <article
      className={cn(
        'account-card bg-white border border-teale-border rounded-teale mb-3 overflow-hidden transition-all hover:shadow-teale hover:border-teale-border-strong',
        status
      )}
    >
      {/* ── Zone 1 : Header ─────────────────────────────────────────────────── */}
      <div className="grid grid-cols-[auto_1fr_auto] gap-3.5 items-center px-[18px] py-4">
        <ClientLogo client={client} size={56} />

        <div className="min-w-0">
          <Link
            to={`/client/${client.id}`}
            className="font-semibold text-[15.5px] tracking-[-0.005em] text-[#1A2433] hover:underline mb-1 inline-block"
          >
            {client.nom}
          </Link>
          <div className="text-xs text-ink-muted flex gap-2 items-center flex-wrap">
            {meta.map((m, i) => (
              <span key={i} className="flex items-center gap-2">
                {i > 0 && <span className="w-[3px] h-[3px] bg-ink-muted rounded-full opacity-50" />}
                <span>{m}</span>
              </span>
            ))}
            <span className="w-[3px] h-[3px] bg-ink-muted rounded-full opacity-50" />
            <span className={cn('text-xs', CHURN_TONE_CLASS[churn.tone])}>
              {churn.text}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Kebab menu */}
          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="p-2 rounded-full text-ink-muted hover:bg-cream hover:text-[#1A2433] transition-colors"
              aria-label={`Actions sur ${client.nom}`}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>
            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 top-full mt-1.5 z-30 min-w-[180px] bg-white border border-teale-border rounded-xl shadow-teale py-1.5"
              >
                <MenuItem
                  icon={<Pencil className="h-3.5 w-3.5" />}
                  label="Modifier les infos"
                  onClick={() => { setMenuOpen(false); setEditOpen(true) }}
                />
                {isArchived ? (
                  <MenuItem
                    icon={<ArchiveRestore className="h-3.5 w-3.5" />}
                    label="Restaurer le client"
                    onClick={handleUnarchive}
                  />
                ) : (
                  <MenuItem
                    icon={<Archive className="h-3.5 w-3.5" />}
                    label="Archiver le client"
                    onClick={handleArchive}
                  />
                )}
                <div className="my-1 h-px bg-teale-border" />
                <MenuItem
                  icon={<Trash2 className="h-3.5 w-3.5" />}
                  label="Supprimer définitivement"
                  onClick={() => { setMenuOpen(false); setDeleteOpen(true) }}
                  danger
                />
              </div>
            )}
          </div>
          <Link to={`/client/${client.id}`} className="teale-cta">
            Détails →
          </Link>
        </div>
      </div>

      {isArchived && (
        <div className="px-[18px] py-2 bg-cream border-y border-teale-border text-[12px] text-ink-soft flex items-center gap-2">
          <Archive className="h-3.5 w-3.5" />
          Archivé · plus visible dans les listes principales
        </div>
      )}

      {/* ── Zone 2 : Bandeau financier ──────────────────────────────────────── */}
      <FinancialBanner client={client} variant="compact" />

      {/* ── Zone 3 : Bandeau Produits ───────────────────────────────────────── */}
      <ProductsBanner client={client} />

      {/* ── Zone 4 : Bandeau Upsell (conditionnel) ──────────────────────────── */}
      {upsell && (
        <div
          className="flex items-center gap-3 px-[18px] py-3 border-b border-teale-border text-[13px]"
          style={{ background: 'linear-gradient(90deg, rgba(47,143,92,0.08), rgba(47,143,92,0.02))' }}
        >
          <div className="w-7 h-7 rounded-lg bg-status-run-bg text-status-run grid place-items-center text-sm flex-shrink-0">
            ↗
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[11px] uppercase tracking-[0.06em] text-status-run font-bold mb-0.5">
              {upsell.title}
            </div>
            <div className="text-[12.5px] text-ink-soft">{upsell.detail}</div>
            <div className="w-20 h-1 bg-status-run-bg/60 rounded-full overflow-hidden mt-1.5">
              <div
                className="h-full bg-status-run rounded-full transition-all"
                style={{ width: `${(upsell.stage / 4) * 100}%` }}
              />
            </div>
            <div className="text-[10.5px] text-status-run font-semibold mt-1">
              Étape {upsell.stage}/4 · {upsell.stageLabel}
            </div>
          </div>
          <div className="text-right">
            <div className="font-display text-[22px] font-semibold text-status-run leading-none tracking-[-0.02em]">
              +{upsell.amountKEur} k€
            </div>
            <div className="text-[10.5px] text-status-run font-semibold mt-0.5">
              {upsell.period}
            </div>
          </div>
        </div>
      )}

      {/* ── Zone 5 : Contacts (3 cellules) ──────────────────────────────────── */}
      <ContactsRow contacts={contacts} />

      {/* ── Zone 6 : Timeline ───────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2">
        <ActivityCol label="← 3 dernières actions" items={pastActions} variant="past" />
        <div className="md:border-l border-teale-border md:border-t-0 border-t">
          <ActivityCol label="Prochaines actions →" items={upcomingActions} variant="future" />
        </div>
      </div>

      <EditClientDataDialog
        open={editOpen}
        client={client}
        onClose={() => setEditOpen(false)}
        onSave={handleSave}
      />

      <Dialog open={deleteOpen} onOpenChange={(v) => !v && setDeleteOpen(false)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display font-bold text-xl">
              Supprimer définitivement ce client ?
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-2 text-[13.5px] text-ink-soft">
            <p>
              <strong className="text-[#1A2433]">{client.nom}</strong> sera retiré de la base de données,
              ainsi que toutes ses données associées : notes, RDV, ateliers, plan d'action, contacts, etc.
            </p>
            <p className="text-status-risk font-medium">Cette action est irréversible.</p>
            <p className="text-[12px] text-ink-muted">
              Si tu veux juste le retirer des listes, préfère <strong>Archiver</strong> (réversible).
            </p>
          </div>
          <DialogFooter>
            <button type="button" className="btn-secondary" onClick={() => setDeleteOpen(false)}>
              Annuler
            </button>
            <button
              type="button"
              className="btn-primary"
              style={{ background: 'var(--status-risk)', borderColor: 'var(--status-risk)' }}
              onClick={handleConfirmDelete}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Supprimer définitivement
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </article>
  )
}

function MenuItem({
  icon, label, onClick, danger,
}: {
  icon: React.ReactNode
  label: string
  onClick: () => void
  danger?: boolean
}) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className={cn(
        'w-full text-left flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium transition-colors',
        danger
          ? 'text-status-risk hover:bg-status-risk-bg'
          : 'text-[#1A2433] hover:bg-cream'
      )}
    >
      {icon}
      {label}
    </button>
  )
}

// =============================================================================
// Sous-composant local : colonne d'activité (timeline)
// =============================================================================

function ActivityCol({
  label,
  items,
  variant,
}: {
  label: string
  items: ActionItem[]
  variant: 'past' | 'future'
}) {
  return (
    <div className="px-[18px] py-3.5">
      <div className="text-[10px] uppercase tracking-[0.08em] text-ink-muted font-bold mb-2.5 flex items-center gap-1.5">
        {label}
      </div>
      {items.length === 0 ? (
        <div className="text-[12.5px] text-ink-muted italic">Aucune activité</div>
      ) : (
        items.map((item, i) => (
          <div key={i} className="grid grid-cols-[auto_1fr] gap-2.5 py-1 items-start text-[12.5px]">
            <div
              className={cn(
                'activity-bullet',
                variant === 'past' ? 'past' : item.priority === 'urgent' ? 'future-urgent' : item.priority === 'warn' ? 'future-warn' : 'future'
              )}
            />
            <div className="min-w-0">
              <div className="text-[#1A2433] font-medium leading-snug">{item.title}</div>
              <div className="text-[11.5px] text-ink-muted font-medium mt-0.5">{item.date}</div>
            </div>
          </div>
        ))
      )}
    </div>
  )
}
