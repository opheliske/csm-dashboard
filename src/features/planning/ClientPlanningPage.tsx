import { useMemo, useState } from 'react'
import { useParams, useSearchParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useClients } from '../../hooks/useClients'
import { useAnnualPlan } from '../../hooks/useAnnualPlan'
import { useAppToast } from '../../components/layout/Layout'
import { cn } from '../../lib/utils'
import type { ActionMonth, ActionType, PlannedAction, QuarterId } from '../../types'
import { AnnualRoadmap } from './AnnualRoadmap'
import { QuarterDetail } from './QuarterDetail'
import { SuggestionsCard } from './SuggestionsCard'
import { ActionFormDialog, type ActionFormValues } from './ActionFormDialog'
import { EditThemeDialog } from './EditThemeDialog'
import { getQuarterStatus, QUARTER_MONTHS } from './planningUtils'

const AVAILABLE_YEARS = [2025, 2026, 2027]

export default function ClientPlanningPage() {
  const { clientId } = useParams<{ clientId: string }>()
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const { getClient } = useClients()
  const { addToast } = useAppToast()
  const { getPlan, addAction, updateAction, deleteAction, setQuarterTheme, duplicatePlan } = useAnnualPlan()

  const yearParam = Number(searchParams.get('year')) || new Date().getFullYear()
  const quarterParam = (searchParams.get('quarter') as QuarterId) || undefined

  const client = clientId ? getClient(clientId) : undefined

  const plan = useMemo(
    () => (client ? getPlan(client.id, yearParam) : null),
    [client, getPlan, yearParam]
  )

  // Trimestre sélectionné : query param ou trimestre courant
  const defaultQuarter = useMemo<QuarterId>(() => {
    if (quarterParam) return quarterParam
    const today = new Date()
    const currentQ = (['Q1', 'Q2', 'Q3', 'Q4'] as QuarterId[]).find((q) => getQuarterStatus(q, yearParam, today) === 'current')
    return currentQ ?? 'Q1'
  }, [quarterParam, yearParam])

  const [selectedQuarter, setSelectedQuarter] = useState<QuarterId>(defaultQuarter)

  // Modales
  const [actionDialog, setActionDialog] = useState<{
    open: boolean
    action: PlannedAction | null
    defaults?: { quarterId: QuarterId; month: ActionMonth; type: ActionType }
  }>({ open: false, action: null })

  const [themeDialog, setThemeDialog] = useState<{ open: boolean; quarterId: QuarterId | null }>({
    open: false,
    quarterId: null,
  })

  if (!client) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <p className="font-display font-semibold text-xl text-[#1A2433]">Client introuvable</p>
        <button className="teale-btn mt-6" onClick={() => navigate('/clients')}>
          <ArrowLeft className="h-4 w-4" />
          Retour aux clients
        </button>
      </div>
    )
  }

  if (!plan) return null

  const selectedQuarterTheme = plan.quarters.find((q) => q.id === selectedQuarter)

  // Trimestre vide → afficher suggestions
  const selectedQuarterActions = plan.actions.filter((a) => a.quarterId === selectedQuarter)
  const showSuggestions = selectedQuarterActions.length === 0 && selectedQuarterTheme

  function handleSelectQuarter(q: QuarterId) {
    setSelectedQuarter(q)
    const next = new URLSearchParams(searchParams)
    next.set('quarter', q)
    setSearchParams(next, { replace: true })
  }

  function handleSelectYear(y: number) {
    const next = new URLSearchParams(searchParams)
    next.set('year', String(y))
    setSearchParams(next, { replace: true })
  }

  function openAddAction(month: ActionMonth, type: ActionType) {
    setActionDialog({
      open: true,
      action: null,
      defaults: { quarterId: selectedQuarter, month, type },
    })
  }

  function openEditAction(action: PlannedAction) {
    setActionDialog({ open: true, action, defaults: undefined })
  }

  function handleSaveAction(values: ActionFormValues) {
    const metadata = {
      participants: values.participants,
      duration: values.duration,
      format: values.format,
      visibleToClient: values.visibleToClient,
      kitId: values.kitId,
      atelierId: values.atelierId,
    }
    if (actionDialog.action) {
      updateAction(client!.id, plan!.year, actionDialog.action.id, {
        name: values.name,
        type: values.type,
        month: values.month,
        scheduledDate: values.scheduledDate,
        status: values.status,
        description: values.description,
        metadata: { ...actionDialog.action.metadata, ...metadata },
      })
      addToast('Action mise à jour')
    } else {
      const quarterId = actionDialog.defaults?.quarterId ?? selectedQuarter
      addAction(client!.id, plan!.year, {
        quarterId,
        month: values.month,
        type: values.type,
        name: values.name,
        scheduledDate: values.scheduledDate,
        status: values.status,
        description: values.description,
        metadata,
      })
      addToast('Action ajoutée')
    }
    setActionDialog({ open: false, action: null })
  }

  function handleDeleteAction() {
    if (!actionDialog.action) return
    deleteAction(client!.id, plan!.year, actionDialog.action.id)
    addToast('Action supprimée', 'info')
    setActionDialog({ open: false, action: null })
  }

  function handleSaveTheme(patch: { themeName: string; description?: string }) {
    if (!themeDialog.quarterId) return
    setQuarterTheme(client!.id, plan!.year, themeDialog.quarterId, patch)
    addToast('Thématique mise à jour')
    setThemeDialog({ open: false, quarterId: null })
  }

  function handleDuplicate() {
    const target = plan!.year + 1
    duplicatePlan(client!.id, plan!.year, target)
    addToast(`Plan dupliqué vers ${target}`)
    handleSelectYear(target)
  }

  return (
    <div className="animate-fade-in pb-10 max-w-[1480px]">
      {/* Header */}
      <div className="flex items-end justify-between gap-6 mb-6 flex-wrap">
        <div>
          <div className="text-[12.5px] text-ink-muted mb-1.5">
            <Link to="/" className="hover:text-[#1A2433]">Dashboard</Link>
            <span className="mx-1.5">/</span>
            <Link to={`/client/${client.id}`} className="hover:text-[#1A2433]">{client.nom}</Link>
            <span className="mx-1.5">/</span>
            <span>Planning thématique</span>
          </div>
          <h1 className="font-display text-[28px] font-semibold tracking-[-0.01em] leading-[1.1] text-[#1A2433] flex items-baseline gap-3 flex-wrap">
            Planning thématique
            <span className="text-ink-muted text-[22px]">· {client.nom}</span>
          </h1>
          <p className="text-ink-soft text-[13px] mt-1.5">
            Vue d'ensemble annuelle des thématiques, communications et ateliers programmés.
          </p>
        </div>

        {/* Controls */}
        <div className="flex gap-2 items-center flex-wrap">
          {/* Année */}
          <div className="flex gap-1 p-1 bg-white border border-teale-border rounded-full">
            {AVAILABLE_YEARS.map((y) => (
              <button
                key={y}
                type="button"
                onClick={() => handleSelectYear(y)}
                className={cn(
                  'px-3.5 py-1.5 rounded-full text-[12.5px] font-semibold transition-colors',
                  yearParam === y ? 'bg-[#1A2433] text-white' : 'text-ink-soft hover:text-[#1A2433]'
                )}
              >
                {y}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="teale-btn teale-btn-primary"
            onClick={() => openAddAction(QUARTER_MONTHS[selectedQuarter][0], 'kit')}
          >
            + Nouvelle action
          </button>
        </div>
      </div>

      {/* Roadmap annuelle */}
      <AnnualRoadmap
        plan={plan}
        selectedQuarter={selectedQuarter}
        onSelectQuarter={handleSelectQuarter}
      />

      {/* Détail trimestre */}
      <QuarterDetail
        plan={plan}
        quarterId={selectedQuarter}
        onEditTheme={() => setThemeDialog({ open: true, quarterId: selectedQuarter })}
        onDuplicate={handleDuplicate}
        onAddAction={openAddAction}
        onEditAction={openEditAction}
      />

      {/* Suggestions Teale (si trimestre vide) */}
      {showSuggestions && selectedQuarterTheme && (
        <SuggestionsCard
          themeName={selectedQuarterTheme.themeName}
          quarterId={selectedQuarter}
          year={plan!.year}
          onAdd={(sugg) => {
            addAction(client!.id, plan!.year, {
              quarterId: selectedQuarter,
              month: sugg.month,
              type: sugg.type,
              name: sugg.name,
              description: sugg.description,
              status: 'planned',
              metadata: { ...sugg.metadata, visibleToClient: true },
            })
            addToast('Suggestion ajoutée au plan')
          }}
        />
      )}

      {/* Modales */}
      <ActionFormDialog
        open={actionDialog.open}
        onClose={() => setActionDialog({ open: false, action: null })}
        initial={actionDialog.action}
        defaults={actionDialog.defaults}
        onSave={handleSaveAction}
        onDelete={actionDialog.action ? handleDeleteAction : undefined}
      />

      <EditThemeDialog
        open={themeDialog.open}
        onClose={() => setThemeDialog({ open: false, quarterId: null })}
        quarter={themeDialog.quarterId ? plan.quarters.find((q) => q.id === themeDialog.quarterId) ?? null : null}
        onSave={handleSaveTheme}
      />
    </div>
  )
}
