import { Search } from 'lucide-react'
import { Input } from '../../../components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select'
import { cn } from '../../../lib/utils'
import { FORMAT_META, AUDIENCE_META, SECTION_META, type KitFormat, type KitAudience, type KitSection } from '../types'

export interface KitFiltersValue {
  search: string
  section: KitSection | 'all'
  format: KitFormat | 'all'
  audience: KitAudience | 'all'
  thematique: string
}

interface KitFiltersProps {
  value: KitFiltersValue
  onChange: (next: KitFiltersValue) => void
  /** Liste des thématiques uniques calculée par le parent */
  thematiques: string[]
  /** Si true, masque le filtre section (sur les pages section dédiée) */
  hideSection?: boolean
  className?: string
}

export function KitFilters({ value, onChange, thematiques, hideSection, className }: KitFiltersProps) {
  function patch<K extends keyof KitFiltersValue>(key: K, v: KitFiltersValue[K]) {
    onChange({ ...value, [key]: v })
  }

  return (
    <div className={cn('flex gap-3 flex-wrap items-center', className)}>
      <div className="relative flex-1 min-w-[220px] max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
        <Input
          className="pl-9 rounded-full bg-white border-teale-border"
          placeholder="Rechercher un kit…"
          value={value.search}
          onChange={(e) => patch('search', e.target.value)}
        />
      </div>

      {!hideSection && (
        <Select value={value.section} onValueChange={(v) => patch('section', v as KitSection | 'all')}>
          <SelectTrigger className="w-44 rounded-full bg-white border-teale-border"><SelectValue placeholder="Section" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes sections</SelectItem>
            {(Object.keys(SECTION_META) as KitSection[]).map((s) => (
              <SelectItem key={s} value={s}>{SECTION_META[s].emoji} {SECTION_META[s].label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      <Select value={value.format} onValueChange={(v) => patch('format', v as KitFormat | 'all')}>
        <SelectTrigger className="w-40 rounded-full bg-white border-teale-border"><SelectValue placeholder="Format" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Tous formats</SelectItem>
          {(Object.keys(FORMAT_META) as KitFormat[]).map((f) => (
            <SelectItem key={f} value={f}>{FORMAT_META[f].emoji} {FORMAT_META[f].label}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={value.audience} onValueChange={(v) => patch('audience', v as KitAudience | 'all')}>
        <SelectTrigger className="w-44 rounded-full bg-white border-teale-border"><SelectValue placeholder="Audience" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Toutes audiences</SelectItem>
          {(Object.keys(AUDIENCE_META) as KitAudience[]).map((a) => (
            <SelectItem key={a} value={a}>{AUDIENCE_META[a].emoji} {AUDIENCE_META[a].label}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      {thematiques.length > 0 && (
        <Select value={value.thematique} onValueChange={(v) => patch('thematique', v)}>
          <SelectTrigger className="w-44 rounded-full bg-white border-teale-border"><SelectValue placeholder="Thématique" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes thématiques</SelectItem>
            {thematiques.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
          </SelectContent>
        </Select>
      )}
    </div>
  )
}
