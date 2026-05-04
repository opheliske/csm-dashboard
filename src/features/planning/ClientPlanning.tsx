import { useMemo, useState } from 'react'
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

// =============================================================================
// ClientPlanning — composant réutilisable (page ou embarqué dans un onglet)
// API controlled/uncontrolled : si year/quarter sont passés en props, le parent
// gère l'état (utile pour sync URL côté ClientPlanningPage).
// =============================================================================

interface ClientPlanningProps {
  clientId: string
  /** 'embedded' = sans titre/desc (rendu compact pour onglet) */
  variant?: 'standalone' | 'embedded'
  /** Mode controlled (optionnel) — sinon état local */
  year?: number
  onYearChange?: (year: number) => void
  quarter?: QuarterId
  onQuarterChange?: (q: QuarterId) => void
}

export function ClientPlanning({
  clientId,
  variant = 'standalone',
  year: controlledYear,
  onYearChange,
  quarter: controlledQuarter,
  onQuarterChange,
}: ClientPlanningProps) {
  const { getClient } = useClients()
  const { addToast } = useAppToast()
  const { getPlan, addAction, updateAction, deleteAction, setQuarterTheme, duplicatePlan } = useAnnualPlan()

  // Année — controlled / uncontrolled
  const [internalYear, setInternalYear] = useState<number>(
    controlledYear ?? new Date().getFullYear()
  )
  const year = controlledYear ?? internalYear
  function setYear(y: number) {
    if (onYearChange) onYearChange(y)
    else setInternalYear(y)
  }

  const client = getClient(clientId)

  // Trimestre — par défaut le trimestre courant pour l'année sélectionnée
  const defaultQuarter = useMemo<QuarterId>(() => {
    const today = new Date()
    const currentQ = (['Q1', 'Q2', 'Q3', 'Q4'] as QuarterId[]).find(
      (q) => getQuarterStatus(q, year, today) === 'current'
    )
    return currentQ ?? 'Q1'
  }, [year])

  const [internalQuarter, setInternalQuarter] = useState<QuarterId>(controlledQuarter ?? defaultQuarter)
  const selectedQuarter = controlledQuarter ?? internalQuarter
  function setSelectedQuarter(q: QuarterId) {
    if (onQuarterChange) onQuarterChange(q)
    else setInternalQuarter(q)
  }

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

  const plan = useMemo(
    () => (client ? getPlan(client.id, year) : null),
    [client, getPlan, year]
  )

  if (!client || !plan) return null

  const selectedQuarterTheme = plan.quarters.find((q) => q.id === selectedQuarter)
  const selectedQuarterActions = plan.actions.filter((a) => a.quarterId === selectedQuarter)
  const showSuggestions = selectedQuarterActions.length === 0 && selectedQuarterTheme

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
    setYear(target)
  }

  return (
    <div className={cn(variant === 'standalone' && 'pb-10 max-w-[1480px]')}>
      {/* Controls (année + nouvelle action) */}
      <div className="flex items-center justify-between gap-3 mb-5 flex-wrap">
        {variant === 'standalone' ? (
          <p className="text-ink-soft text-[13px]">
            Vue d'ensemble annuelle des thématiques, communications et ateliers programmés.
          </p>
        ) : (
          <p className="text-[12.5px] text-ink-muted">
            Roadmap thématique trimestrielle pour {client.nom}
          </p>
        )}

        <div className="flex gap-2 items-center flex-wrap">
          <div className="flex gap-1 p-1 bg-white border border-teale-border rounded-full">
            {AVAILABLE_YEARS.map((y) => (
              <button
                key={y}
                type="button"
                onClick={() => setYear(y)}
                className={cn(
                  'px-3.5 py-1.5 rounded-full text-[12.5px] font-semibold transition-colors',
                  year === y ? 'bg-[#1A2433] text-white' : 'text-ink-soft hover:text-[#1A2433]'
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
        onSelectQuarter={setSelectedQuarter}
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
          year={plan.year}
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
