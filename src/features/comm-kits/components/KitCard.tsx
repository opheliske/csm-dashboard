import { Link } from 'react-router-dom'
import { Sparkles, ArrowRight } from 'lucide-react'
import { cn, formatDate } from '../../../lib/utils'
import { useCommKitsContext } from '../CommKitsContext'
import { isKitNew } from '../hooks/useCommKits'
import { SECTION_META, FORMAT_META, type CommKit } from '../types'

interface KitCardProps {
  kit: CommKit
  /** 'compact' = aperçu en home, 'full' = grille section */
  variant?: 'compact' | 'full'
}

export function KitCard({ kit, variant = 'full' }: KitCardProps) {
  const { basePath } = useCommKitsContext()
  const sectionMeta = SECTION_META[kit.section]
  const isNew = isKitNew(kit)

  return (
    <Link
      to={`${basePath}/${kit.slug}`}
      className="group bg-white border border-teale-border rounded-teale overflow-hidden hover:shadow-teale hover:border-teale-border-strong transition-all flex flex-col"
    >
      {/* Cover */}
      <div
        className={cn('relative', variant === 'compact' ? 'h-24' : 'h-32')}
        style={{
          background: kit.coverImageUrl
            ? `url(${kit.coverImageUrl}) center/cover no-repeat`
            : sectionMeta.gradient,
        }}
      >
        {isNew && (
          <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white text-[#1A2433] text-[10px] font-bold uppercase tracking-wide shadow-sm">
            <Sparkles className="h-3 w-3" />
            Nouveau
          </span>
        )}
        <span
          className="absolute top-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold"
          style={{ background: 'rgba(255,255,255,0.85)', color: sectionMeta.color }}
        >
          {sectionMeta.emoji} {sectionMeta.label}
        </span>
      </div>

      {/* Body */}
      <div className={cn('flex flex-col flex-1', variant === 'compact' ? 'p-3.5' : 'p-4')}>
        <h3 className={cn(
          'font-display font-semibold text-[#1A2433] leading-tight',
          variant === 'compact' ? 'text-[14px]' : 'text-[15.5px]'
        )}>
          {kit.title}
        </h3>
        <p className={cn(
          'text-ink-soft mt-1 line-clamp-2 flex-1',
          variant === 'compact' ? 'text-[12px]' : 'text-[12.5px]'
        )}>
          {kit.shortDescription}
        </p>

        {/* Pills format */}
        <div className="mt-2.5 flex items-center gap-1.5 flex-wrap">
          {kit.formats.slice(0, 3).map((f) => (
            <span
              key={f}
              className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-cream text-ink-soft"
            >
              <span aria-hidden>{FORMAT_META[f].emoji}</span>
              {FORMAT_META[f].label}
            </span>
          ))}
          {kit.formats.length > 3 && (
            <span className="text-[10px] text-ink-muted font-medium">
              +{kit.formats.length - 3}
            </span>
          )}
        </div>

        <div className="mt-2.5 pt-2.5 border-t border-teale-border flex items-center justify-between">
          <span className="text-[11px] text-ink-muted">{formatDate(kit.publishedAt, 'd MMM yyyy')}</span>
          <span className="text-[11.5px] font-semibold text-[#1A2433] flex items-center gap-1 group-hover:underline">
            Voir le kit
            <ArrowRight className="h-3 w-3" />
          </span>
        </div>
      </div>
    </Link>
  )
}
