import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Inbox } from 'lucide-react'
import { usePortalClient } from '../../../../components/portal/usePortalClient'
import { useAteliers } from '../../../../hooks/useAteliers'
import { useAppToast } from '../../../../components/layout/Layout'
import { useWorkshops } from '../../hooks/useWorkshops'
import { useWorkshopStats } from '../hooks/useWorkshopStats'
import { useWorkshopRecommendation } from '../hooks/useWorkshopRecommendation'
import { NewAtelierDialog } from '../../../ateliers/NewAtelierDialog'
import { PageHeader, WorkshopStatsRow, RecommendationBanner } from '../components/WorkshopStats'
import { MainTabs, WorkshopSubTabs, type MainTabId, type SubTabId } from '../components/WorkshopTabs'
import { ActiveWorkshopRow, HistoryWorkshopRow } from '../components/WorkshopRows'
import { CatalogControls, CatalogCategorySection } from '../components/WorkshopCatalog'
import type { Atelier } from '../../../../types'
import type { Workshop, WorkshopCategoryId, WorkshopFormat } from '../../types'

// =============================================================================
// ClientWorkshopsPage — page principale "Vos ateliers" côté portail client.
// =============================================================================

interface RequestPrefill {
  topic: string
  description: string
}

export default function ClientWorkshopsPage() {
  const client = usePortalClient()
  const navigate = useNavigate()
  const { getForClient, createAtelier } = useAteliers()
  const { workshops, categories, filter } = useWorkshops()
  const stats = useWorkshopStats(client?.id)
  const reco = useWorkshopRecommendation(client?.id)
  const { addToast } = useAppToast()

  const [mainTab, setMainTab] = useState<MainTabId>('mine')
  const [subTab, setSubTab] = useState<SubTabId>('upcoming')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [prefill, setPrefill] = useState<RequestPrefill | null>(null)

  // Filtres catalogue
  const [search, setSearch] = useState('')
  const [format, setFormat] = useState<WorkshopFormat | 'all'>('all')
  const [selectedCats, setSelectedCats] = useState<WorkshopCategoryId[]>([])

  const ateliers = useMemo(() => client ? getForClient(client.id) : [], [client, getForClient])

  // Buckets (calculé avant early-return pour respecter rules-of-hooks)
  const buckets = useMemoBuckets(ateliers)

  const filteredCatalog = useMemo(() => filter({
    categories: selectedCats.length > 0 ? selectedCats : undefined,
    format,
    search,
  }), [filter, selectedCats, format, search])

  if (!client) return null

  const counts = {
    mine: buckets.upcoming.length + buckets.completed.length + buckets.cancelled.length,
    catalogue: workshops.length,
    upcoming: buckets.upcoming.length,
    completed: buckets.completed.length,
    cancelled: buckets.cancelled.length,
  }

  const visibleRows = subTab === 'upcoming'
    ? buckets.upcoming
    : subTab === 'completed'
      ? buckets.completed
      : buckets.cancelled

  function openRequestDialog(prefillData?: RequestPrefill) {
    setPrefill(prefillData ?? null)
    setDialogOpen(true)
  }

  function pickCatalogWorkshop(w: Workshop) {
    openRequestDialog({ topic: w.title, description: w.shortDescription })
  }

  function toggleCat(id: WorkshopCategoryId) {
    setSelectedCats((prev) => prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id])
  }

  function openDetail(atelier: Atelier) {
    navigate(`/portail/${client!.id}/ateliers/${atelier.id}`)
  }

  return (
    <div className="animate-fade-in pb-10">
      <PageHeader onRequest={() => openRequestDialog()} />
      <WorkshopStatsRow stats={stats} />
      <MainTabs active={mainTab} onChange={setMainTab} counts={{ mine: counts.mine, catalogue: counts.catalogue }} />

      {mainTab === 'mine' && (
        <>
          <WorkshopSubTabs
            active={subTab}
            onChange={setSubTab}
            counts={{ upcoming: counts.upcoming, completed: counts.completed, cancelled: counts.cancelled }}
          />

          {visibleRows.length === 0 ? (
            <EmptyRows
              tab={subTab}
              onBrowseCatalog={() => setMainTab('catalogue')}
            />
          ) : (
            <div>
              {visibleRows.map((a) =>
                subTab === 'upcoming'
                  ? <ActiveWorkshopRow  key={a.id} atelier={a} onClick={() => openDetail(a)} />
                  : <HistoryWorkshopRow key={a.id} atelier={a} onClick={() => openDetail(a)} />
              )}
            </div>
          )}

          {/* Recommandation contextuelle sous la liste "À venir" */}
          {subTab === 'upcoming' && reco && (
            <div className="mt-5">
              <RecommendationBanner
                reco={reco}
                onPick={() => pickCatalogWorkshop(reco.workshop)}
              />
            </div>
          )}
        </>
      )}

      {mainTab === 'catalogue' && (
        <>
          {reco && (
            <RecommendationBanner
              reco={reco}
              onPick={() => pickCatalogWorkshop(reco.workshop)}
            />
          )}

          <CatalogControls
            search={search}
            onSearchChange={setSearch}
            format={format}
            onFormatChange={setFormat}
            selectedCats={selectedCats}
            onToggleCat={toggleCat}
            categories={categories}
          />

          {filteredCatalog.length === 0 ? (
            <div className="bg-white border border-teale-border rounded-teale p-10 text-center">
              <Inbox className="h-10 w-10 mx-auto text-ink-muted mb-3" />
              <p className="font-display font-semibold text-lg text-[#1A2433]">
                Aucun atelier ne correspond à votre recherche.
              </p>
              <p className="text-sm text-ink-muted mt-1">Essayez d'élargir les filtres.</p>
            </div>
          ) : (
            categories.map((cat) => {
              const items = filteredCatalog.filter((w) => w.categoryId === cat.id)
              if (items.length === 0) return null
              return (
                <CatalogCategorySection
                  key={cat.id}
                  category={cat}
                  workshops={items}
                  onPick={pickCatalogWorkshop}
                />
              )
            })
          )}
        </>
      )}

      <NewAtelierDialog
        open={dialogOpen}
        onClose={() => { setDialogOpen(false); setPrefill(null) }}
        clientId={client.id}
        initialTopic={prefill?.topic}
        initialDescription={prefill?.description}
        onSubmit={(input) => {
          try {
            createAtelier(input, 'client')
            addToast('Demande envoyée à votre CSM ✉️')
            setDialogOpen(false)
            setPrefill(null)
          } catch (err) {
            addToast(err instanceof Error ? err.message : 'Erreur', 'error')
          }
        }}
      />
    </div>
  )
}

// ─── Helpers ──────────────────────────────────────────────────────────────

function useMemoBuckets(ateliers: Atelier[]) {
  return useMemo(() => {
    const upcoming: Atelier[] = []
    const completed: Atelier[] = []
    const cancelled: Atelier[] = []
    for (const a of ateliers) {
      if (a.status === 'cancelled') cancelled.push(a)
      else if (a.status === 'done') completed.push(a)
      else upcoming.push(a)
    }
    upcoming.sort((a, b) => (a.confirmedDate ?? a.createdAt).localeCompare(b.confirmedDate ?? b.createdAt))
    completed.sort((a, b) => (b.confirmedDate ?? b.createdAt).localeCompare(a.confirmedDate ?? a.createdAt))
    cancelled.sort((a, b) => (b.cancelledAt ?? b.createdAt).localeCompare(a.cancelledAt ?? a.createdAt))
    return { upcoming, completed, cancelled }
  }, [ateliers])
}

function EmptyRows({ tab, onBrowseCatalog }: { tab: SubTabId; onBrowseCatalog: () => void }) {
  const messages: Record<SubTabId, { title: string; sub: string }> = {
    upcoming:  { title: 'Aucun atelier à venir', sub: 'Parcourez le catalogue Teale ci-dessous pour proposer un atelier à vos équipes.' },
    completed: { title: 'Aucun atelier terminé pour l\'instant', sub: 'Vos retours apparaîtront ici une fois les ateliers tenus.' },
    cancelled: { title: 'Aucun atelier annulé', sub: '' },
  }
  const m = messages[tab]
  return (
    <div className="bg-white border border-teale-border rounded-teale p-10 text-center">
      <Inbox className="h-10 w-10 mx-auto text-ink-muted mb-3" />
      <p className="font-display font-semibold text-lg text-[#1A2433]">{m.title}</p>
      {m.sub && <p className="text-sm text-ink-muted mt-1">{m.sub}</p>}
      {tab === 'upcoming' && (
        <button
          type="button"
          className="btn-secondary mt-4"
          onClick={onBrowseCatalog}
        >
          Voir le catalogue Teale →
        </button>
      )}
    </div>
  )
}
