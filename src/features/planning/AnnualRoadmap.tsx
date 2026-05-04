import { QuarterCard } from './QuarterCard'
import type { AnnualPlan, QuarterId } from '../../types'

interface AnnualRoadmapProps {
  plan: AnnualPlan
  selectedQuarter: QuarterId
  onSelectQuarter: (q: QuarterId) => void
}

export function AnnualRoadmap({ plan, selectedQuarter, onSelectQuarter }: AnnualRoadmapProps) {
  // Stats globales
  const totals = plan.actions.reduce(
    (acc, a) => {
      if (a.status === 'done') acc.done++
      else if (a.status === 'in-progress') acc.inProgress++
      else acc.toPlan++
      return acc
    },
    { done: 0, inProgress: 0, toPlan: 0 }
  )

  return (
    <section className="bg-white border border-teale-border rounded-[18px] p-[22px] mb-6">
      <div className="flex justify-between items-center mb-[18px] flex-wrap gap-2">
        <h2 className="font-display text-[18px] font-semibold flex items-center gap-2.5 text-[#1A2433]">
          Roadmap annuelle {plan.year}
        </h2>
        <span className="text-xs text-ink-muted">
          {totals.done}/{plan.actions.length} actions terminées · {totals.inProgress} en cours · {totals.toPlan - totals.inProgress} à planifier
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {plan.quarters.map((quarter) => (
          <QuarterCard
            key={quarter.id}
            quarter={quarter}
            actions={plan.actions.filter((a) => a.quarterId === quarter.id)}
            active={selectedQuarter === quarter.id}
            onClick={() => onSelectQuarter(quarter.id)}
          />
        ))}
      </div>
    </section>
  )
}
