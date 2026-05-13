import { useState } from 'react'
import { ExternalLink, FileText, Library, Pencil, Trash2, X } from 'lucide-react'
import { useAteliers } from '../../hooks/useAteliers'
import { useCatalogueKits } from '../../hooks/useCatalogueKits'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select'
import { Input } from '../../components/ui/input'
import { cn } from '../../lib/utils'
import type { Atelier, AtelierAuthorType } from '../../types'

interface AtelierCommunicationPanelProps {
  atelier: Atelier
  viewMode: AtelierAuthorType
}

const NO_KIT_VALUE = '__none__'

export function AtelierCommunicationPanel({ atelier, viewMode }: AtelierCommunicationPanelProps) {
  const isCsm = viewMode === 'csm'
  const { setCommunicationKit, setPdf } = useAteliers()
  const { kits, getKit } = useCatalogueKits()
  const [editing, setEditing] = useState(false)
  const [pdfDraft, setPdfDraft] = useState(atelier.pdfUrl ?? '')
  const [kitDraft, setKitDraft] = useState<string>(atelier.communicationKitId ?? NO_KIT_VALUE)

  const kit = atelier.communicationKitId ? getKit(atelier.communicationKitId) : undefined
  const hasContent = Boolean(kit || atelier.pdfUrl)

  function startEdit() {
    setKitDraft(atelier.communicationKitId ?? NO_KIT_VALUE)
    setPdfDraft(atelier.pdfUrl ?? '')
    setEditing(true)
  }

  function handleSave() {
    setCommunicationKit(atelier.id, kitDraft === NO_KIT_VALUE ? undefined : kitDraft)
    setPdf(atelier.id, pdfDraft.trim() || undefined)
    setEditing(false)
  }

  function handleCancel() {
    setEditing(false)
  }

  function clearAll() {
    setCommunicationKit(atelier.id, undefined)
    setPdf(atelier.id, undefined)
    setEditing(false)
  }

  // ─── Mode CSM en édition ────────────────────────────────────────────────
  if (isCsm && editing) {
    return (
      <div className="border-t border-teale-border px-[22px] py-5 bg-cream/40">
        <SectionTitle />
        <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="text-[11px] font-bold text-ink-muted uppercase tracking-wide">
              Kit de communication
            </label>
            <Select value={kitDraft} onValueChange={setKitDraft}>
              <SelectTrigger className="mt-1 rounded-xl bg-white">
                <SelectValue placeholder="Aucun kit" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NO_KIT_VALUE}>Aucun kit</SelectItem>
                {kits.map((k) => (
                  <SelectItem key={k.id} value={k.id}>
                    {k.title} · {k.thematique}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-[11px] font-bold text-ink-muted uppercase tracking-wide">
              PDF de l'atelier (URL)
            </label>
            <Input
              className="mt-1 rounded-xl bg-white"
              type="url"
              placeholder="https://drive.google.com/..."
              value={pdfDraft}
              onChange={(e) => setPdfDraft(e.target.value)}
            />
          </div>
        </div>
        <div className="mt-3 flex items-center gap-2 flex-wrap">
          <button type="button" className="btn-primary" onClick={handleSave}>
            Enregistrer
          </button>
          <button type="button" className="btn-secondary" onClick={handleCancel}>
            Annuler
          </button>
          {hasContent && (
            <button
              type="button"
              onClick={clearAll}
              className="ml-auto inline-flex items-center gap-1 text-[12px] font-semibold text-ink-soft hover:text-status-risk"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Tout retirer
            </button>
          )}
        </div>
      </div>
    )
  }

  // ─── État vide CSM (rien encore configuré) ──────────────────────────────
  if (isCsm && !hasContent) {
    return (
      <div className="border-t border-teale-border px-[22px] py-4 bg-cream/40">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <SectionTitle />
            <p className="text-[12.5px] text-ink-muted mt-0.5">
              Sélectionnez le kit que le client utilisera pour communiquer auprès des collaborateurs et le PDF de l'atelier.
            </p>
          </div>
          <button type="button" className="teale-btn" onClick={startEdit}>
            <Pencil className="h-3.5 w-3.5" />
            Configurer
          </button>
        </div>
      </div>
    )
  }

  // ─── État vide côté client : on n'affiche rien ──────────────────────────
  if (!isCsm && !hasContent) {
    return null
  }

  // ─── Affichage configuré (CSM ou client) ────────────────────────────────
  return (
    <div className="border-t border-teale-border px-[22px] py-4 bg-cream/40">
      <div className="flex items-start justify-between gap-3 flex-wrap mb-3">
        <SectionTitle />
        {isCsm && (
          <button
            type="button"
            onClick={startEdit}
            className="text-[12px] font-semibold text-ink-soft hover:text-[#1A2433] inline-flex items-center gap-1"
          >
            <Pencil className="h-3.5 w-3.5" />
            Modifier
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {kit ? (
          <ResourceTile
            icon={<Library className="h-4 w-4 text-status-info" />}
            label="Kit de communication"
            title={kit.title}
            sub={`${kit.formats[0] ?? ''} · ${kit.thematique}`}
            href={kit.files[0]?.fileUrl}
          />
        ) : isCsm ? (
          <EmptyTile label="Kit de communication" />
        ) : null}

        {atelier.pdfUrl ? (
          <ResourceTile
            icon={<FileText className="h-4 w-4 text-status-risk" />}
            label="Support PDF"
            title="PDF de l'atelier"
            sub={truncateUrl(atelier.pdfUrl)}
            href={atelier.pdfUrl}
          />
        ) : isCsm ? (
          <EmptyTile label="Support PDF" />
        ) : null}
      </div>
    </div>
  )
}

// ─── Sous-composants ──────────────────────────────────────────────────────

function SectionTitle() {
  return (
    <div className="text-[10px] uppercase tracking-[0.08em] text-ink-muted font-bold">
      Communication & ressources
    </div>
  )
}

function ResourceTile({
  icon, label, title, sub, href,
}: {
  icon: React.ReactNode
  label: string
  title: string
  sub?: string
  href?: string
}) {
  const content = (
    <div className={cn(
      'bg-white border border-teale-border rounded-xl px-3.5 py-3 flex items-start gap-3 h-full',
      href && 'hover:shadow-teale hover:border-teale-border-strong transition-all'
    )}>
      <div className="w-9 h-9 rounded-xl bg-cream grid place-items-center flex-shrink-0">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-ink-muted leading-none">
          {label}
        </p>
        <p className="font-semibold text-[13.5px] text-[#1A2433] mt-1 truncate">{title}</p>
        {sub && <p className="text-[11.5px] text-ink-muted mt-0.5 truncate">{sub}</p>}
      </div>
      {href && <ExternalLink className="h-3.5 w-3.5 text-ink-muted flex-shrink-0 mt-1" />}
    </div>
  )
  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className="block">
        {content}
      </a>
    )
  }
  return content
}

function EmptyTile({ label }: { label: string }) {
  return (
    <div className="bg-white border border-dashed border-teale-border rounded-xl px-3.5 py-3 flex items-center gap-2 text-[12.5px] text-ink-muted">
      <X className="h-3.5 w-3.5" />
      Aucun · {label.toLowerCase()}
    </div>
  )
}

function truncateUrl(url: string, max = 48) {
  if (url.length <= max) return url
  return url.slice(0, max - 1) + '…'
}
