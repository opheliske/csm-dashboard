import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CalendarRange } from 'lucide-react'
import { usePortalClient } from '../../components/portal/usePortalClient'
import { useAnnualPlan } from '../../hooks/useAnnualPlan'
import { cn } from '../../lib/utils'
import type { AnnualPlan, QuarterId } from '../../types'
import { AnnualRoadmap } from '../../features/planning/AnnualRoadmap'
import { QuarterDetail } from '../../features/planning/QuarterDetail'
import { getQuarterStatus } from '../../features/planning/planningUtils'

const AVAILABLE_YEARS = [2025, 2026, 2027]

/** Filtre les actions invisibles côté client */
function filterForClient(plan: AnnualPlan): AnnualPlan {
  return {
    ...plan,
    actions: plan.actions.filter((a) => a.metadata?.visibleToClient !== false),
  }
}

export default function PortalPlanning() {
  const client = usePortalClient()
  const [searchParams, setSearchParams] = useSearchParams()
  const { getPlan } = useAnnualPlan()

  const yearParam = Number(searchParams.get('year')) || new Date().getFullYear()
  const quarterParam = (searchParams.get('quarter') as QuarterId) || undefined

  const plan = useMemo(
    () => (client ? filterForClient(getPlan(client.id, yearParam)) : null),
    [client, getPlan, yearParam]
  )

  const defaultQuarter = useMemo<QuarterId>(() => {
    if (quarterParam) return quarterParam
    const today = new Date()
    const currentQ = (['Q1', 'Q2', 'Q3', 'Q4'] as QuarterId[]).find(
      (q) => getQuarterStatus(q, yearParam, today) === 'current'
    )
    return currentQ ?? 'Q1'
  }, [quarterParam, yearParam])

  const [selectedQuarter, setSelectedQuarter] = useState<QuarterId>(defaultQuarter)

  if (!client || !plan) return null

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

  const isPlanEmpty = plan.actions.length === 0

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header */}
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <h2 className="font-display font-semibold text-[26px] tracking-[-0.01em] text-[#1A2433] flex items-center gap-2">
            <CalendarRange className="h-6 w-6 text-[#1A2433]" />
            Planning thématique
          </h2>
          <p className="text-[12.5px] text-ink-muted mt-0.5">
            Vue d'ensemble annuelle des thématiques, communications et ateliers programmés par votre CSM.
          </p>
        </div>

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
      </div>

      {isPlanEmpty ? (
        <div className="bg-white border border-teale-border rounded-teale p-10 text-center">
          <CalendarRange className="h-10 w-10 mx-auto text-ink-muted mb-3" />
          <p className="font-display font-semibold text-lg text-[#1A2433]">
            Le planning {yearParam} n'a pas encore d'actions partagées
          </p>
          <p className="text-sm text-ink-muted mt-1">
            Votre CSM construit la roadmap du trimestre, elle apparaîtra ici dès qu'elle sera prête.
          </p>
        </div>
      ) : (
        <>
          <AnnualRoadmap
            plan={plan}
            selectedQuarter={selectedQuarter}
            onSelectQuarter={handleSelectQuarter}
          />
          <QuarterDetail
            plan={plan}
            quarterId={selectedQuarter}
            readOnly
          />
        </>
      )}
    </div>
  )
}
