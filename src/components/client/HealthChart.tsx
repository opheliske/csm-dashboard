import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine,
} from 'recharts'
import { formatDate, SANTE_SCORE, SANTE_COLOR } from '../../lib/utils'
import type { HistoriqueSante, NiveauSante } from '../../types'

const Y_LABELS: Record<number, NiveauSante> = {
  1: 'À risque',
  2: 'À surveiller',
  3: 'Bon',
  4: 'Excellent',
}

function CustomTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className="rounded-lg border bg-popover px-3 py-2 text-sm shadow-md">
      <p className="font-medium">{d.niveau}</p>
      <p className="text-muted-foreground text-xs">{d.label}</p>
      {d.commentaire && <p className="mt-1 text-xs max-w-[200px]">{d.commentaire}</p>}
    </div>
  )
}

interface HealthChartProps {
  historique: HistoriqueSante[]
}

export function HealthChart({ historique }: HealthChartProps) {
  const data = historique.map((h) => ({
    label: formatDate(h.date),
    score: SANTE_SCORE[h.niveau],
    niveau: h.niveau,
    commentaire: h.commentaire,
  }))

  return (
    <ResponsiveContainer width="100%" height={200}>
      <LineChart data={data} margin={{ top: 10, right: 16, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
        <XAxis
          dataKey="label"
          tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          domain={[0.5, 4.5]}
          ticks={[1, 2, 3, 4]}
          tickFormatter={(v) => Y_LABELS[v] ?? ''}
          tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
          tickLine={false}
          axisLine={false}
          width={85}
        />
        <Tooltip content={<CustomTooltip />} />
        <Line
          type="monotone"
          dataKey="score"
          stroke="#6366F1"
          strokeWidth={2.5}
          dot={(props: any) => {
            const { cx, cy, payload } = props
            const color = SANTE_COLOR[payload.niveau as NiveauSante]
            return <circle key={cx} cx={cx} cy={cy} r={5} fill={color} stroke="white" strokeWidth={2} />
          }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
