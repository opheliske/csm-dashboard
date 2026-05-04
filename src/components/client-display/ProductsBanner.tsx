import { format, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'
import { cn } from '../../lib/utils'
import { getFormule, getModules } from '../../lib/clientPresentation'
import type { Client } from '../../types'

// =============================================================================
// ProductsBanner — bandeau Formule + 3 module-pills
// Le pill Formule a un tooltip au survol avec les détails (licences, LT…)
// =============================================================================

interface ProductsBannerProps {
  client: Client
}

export function ProductsBanner({ client }: ProductsBannerProps) {
  const modules = getModules(client)

  return (
    <div className="flex items-center gap-2.5 px-[18px] py-3 bg-cream border-b border-teale-border flex-wrap">
      <span className="text-[10px] uppercase tracking-[0.08em] text-ink-muted font-bold mr-1">
        Produits
      </span>

      <FormulePill client={client} />

      <span className="w-px h-4 bg-teale-border-strong mx-1" />

      <span className={cn('module-pill', modules.joy ? 'on' : 'off')}>JOY déployé</span>
      <span className={cn('module-pill', modules.callOrientation ? 'on' : 'off')}>Call orientation</span>
      <span className={cn('module-pill', modules.pulse ? 'on' : 'off')}>Pulse</span>
    </div>
  )
}

function FormulePill({ client }: { client: Client }) {
  const formule = getFormule(client)
  const lic = client.licenses
  const tk = client.tokens
  const tkPct = tk && tk.allocated > 0 ? Math.round((tk.consumed / tk.allocated) * 100) : null
  let demarrage: string | null = null
  try {
    demarrage = format(parseISO(client.dateDebutContrat), 'd MMM yyyy', { locale: fr })
  } catch {
    /* ignore */
  }

  return (
    <span className="formule-pill group relative cursor-help" tabIndex={0}>
      <span className="lab">Formule</span>
      {formule}
      <span className="ml-1.5 w-3.5 h-3.5 rounded-full bg-white/15 grid place-items-center text-[9px] font-bold italic">
        i
      </span>

      <span
        role="tooltip"
        className="opacity-0 invisible translate-y-1 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:visible group-focus-visible:translate-y-0 transition-all absolute top-full left-0 mt-2 w-[280px] bg-[#1A2433] text-white p-3.5 rounded-xl shadow-teale text-[12px] font-normal not-italic z-30 pointer-events-none"
        style={{ fontFamily: 'inherit' }}
      >
        <span className="absolute -top-1.5 left-6 w-2.5 h-2.5 rotate-45 bg-[#1A2433]" />
        <span className="block font-display font-semibold text-[14px] mb-2">
          Formule {formule}
        </span>
        {lic && <TooltipRow label="Licences" value={`${lic.total.toLocaleString('fr-FR')} users`} />}
        {client.ltPerUser != null && (
          <TooltipRow label="LT par personne" value={`${client.ltPerUser} LT/an`} />
        )}
        {tk && tk.allocated > 0 && (
          <>
            <TooltipRow label={`Total ${tk.unit} alloués`} value={`${tk.allocated.toLocaleString('fr-FR')} ${tk.unit}`} />
            <TooltipRow
              label={`${tk.unit} consommés`}
              value={`${tk.consumed.toLocaleString('fr-FR')} ${tk.unit}${tkPct != null ? ` (${tkPct} %)` : ''}`}
            />
          </>
        )}
        {demarrage && <TooltipRow label="Démarrage" value={demarrage} />}
      </span>
    </span>
  )
}

function TooltipRow({ label, value }: { label: string; value: string }) {
  return (
    <span className="flex justify-between py-1 border-t border-white/10 first-of-type:border-t-0 first-of-type:pt-0 text-[12px]">
      <span className="text-white/70">{label}</span>
      <span className="font-display font-semibold">{value}</span>
    </span>
  )
}
