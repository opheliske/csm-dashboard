import { useEffect, useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog'
import { Input } from '../ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'
import type { Client, FormuleTeale, ClientLicenses, ClientTokens, ModulesTeale } from '../../types'

// =============================================================================
// EditClientDataDialog — édition complète d'un client.
// Sections : Identité · Contrat · Financier · Licences · Tokens · Formule & modules · Performance.
// =============================================================================

interface EditClientDataDialogProps {
  open: boolean
  client: Client | null
  onClose: () => void
  onSave: (patch: Partial<Client>) => void
}

const FORMULES: FormuleTeale[] = ['Holistique', 'Tokens', 'Digital']
const TOKEN_UNITS: Array<'LT' | 'tokens'> = ['LT', 'tokens']

interface FormState {
  // Identité
  nom: string
  secteur: string
  nbCollaborateurs: string
  // Contrat
  dateDebutContrat: string
  dateFinContrat: string
  dateChurnNotice: string
  // Financier
  arr: string
  // Licences
  licUsed: string
  licTotal: string
  // Tokens
  tkConsumed: string
  tkAllocated: string
  tkUnit: 'LT' | 'tokens'
  ltPerUser: string
  // Formule + modules
  formule: FormuleTeale
  joy: boolean
  callOrientation: boolean
  pulse: boolean
  // Performance
  activationRate: string
  healthScore: string
}

function buildState(client: Client | null): FormState {
  return {
    nom:              client?.nom ?? '',
    secteur:          client?.secteur ?? '',
    nbCollaborateurs: client?.nbCollaborateurs != null ? String(client.nbCollaborateurs) : '',
    dateDebutContrat: client?.dateDebutContrat ?? '',
    dateFinContrat:   client?.dateFinContrat ?? '',
    dateChurnNotice:  client?.dateChurnNotice ?? '',
    arr:              client?.arr != null ? String(client.arr) : '',
    licUsed:          client?.licenses?.used != null ? String(client.licenses.used) : '',
    licTotal:         client?.licenses?.total != null ? String(client.licenses.total) : '',
    tkConsumed:       client?.tokens?.consumed != null ? String(client.tokens.consumed) : '',
    tkAllocated:      client?.tokens?.allocated != null ? String(client.tokens.allocated) : '',
    tkUnit:           client?.tokens?.unit ?? 'LT',
    ltPerUser:        client?.ltPerUser != null ? String(client.ltPerUser) : '',
    formule:          client?.formule ?? 'Holistique',
    joy:              client?.modules?.joy ?? false,
    callOrientation:  client?.modules?.callOrientation ?? false,
    pulse:            client?.modules?.pulse ?? false,
    activationRate:   client?.activationRate != null ? String(client.activationRate) : '',
    healthScore:      client?.healthScore != null ? String(client.healthScore) : '',
  }
}

export function EditClientDataDialog({ open, client, onClose, onSave }: EditClientDataDialogProps) {
  const [form, setForm] = useState<FormState>(() => buildState(client))

  useEffect(() => {
    if (open) setForm(buildState(client))
  }, [open, client])

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!client) return

    const arr = parseNumber(form.arr)
    const nbCollaborateurs = parseNumber(form.nbCollaborateurs)
    const licenses: ClientLicenses | undefined = (
      form.licUsed === '' && form.licTotal === ''
        ? undefined
        : {
            used:  parseNumber(form.licUsed) ?? 0,
            total: parseNumber(form.licTotal) ?? 0,
          }
    )
    const tokens: ClientTokens | undefined = (
      form.tkConsumed === '' && form.tkAllocated === ''
        ? undefined
        : {
            consumed:  parseNumber(form.tkConsumed) ?? 0,
            allocated: parseNumber(form.tkAllocated) ?? 0,
            unit: form.tkUnit,
          }
    )
    const ltPerUser = parseNumber(form.ltPerUser)
    const modules: ModulesTeale = {
      joy: form.joy,
      callOrientation: form.callOrientation,
      pulse: form.pulse,
    }
    const activationRate = parseNumber(form.activationRate)
    const healthScore = parseNumber(form.healthScore)

    onSave({
      // Identité
      nom: form.nom.trim() || client.nom,
      secteur: form.secteur.trim(),
      nbCollaborateurs: nbCollaborateurs ?? client.nbCollaborateurs,
      // Contrat
      dateDebutContrat: form.dateDebutContrat || client.dateDebutContrat,
      dateFinContrat:   form.dateFinContrat   || client.dateFinContrat,
      dateChurnNotice:  form.dateChurnNotice  || undefined,
      // Financier / produits
      arr,
      licenses,
      tokens,
      ltPerUser,
      formule: form.formule,
      modules,
      // Performance
      activationRate,
      healthScore,
    })
  }

  if (!client) return null

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display font-semibold text-xl">
            Modifier les informations · {client.nom}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* ── Identité ───────────────────────────────────────────────── */}
          <Section title="Identité">
            <Field label="Nom de l'entreprise">
              <Input
                className="rounded-xl"
                value={form.nom}
                onChange={(e) => update('nom', e.target.value)}
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Secteur">
                <Input
                  className="rounded-xl"
                  placeholder="Technologie, Santé, Industrie…"
                  value={form.secteur}
                  onChange={(e) => update('secteur', e.target.value)}
                />
              </Field>
              <Field label="Nb collaborateurs">
                <Input
                  className="rounded-xl"
                  type="number"
                  min={0}
                  placeholder="320"
                  value={form.nbCollaborateurs}
                  onChange={(e) => update('nbCollaborateurs', e.target.value)}
                />
              </Field>
            </div>
          </Section>

          {/* ── Contrat ────────────────────────────────────────────────── */}
          <Section title="Contrat">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Date début">
                <Input
                  className="rounded-xl"
                  type="date"
                  value={form.dateDebutContrat}
                  onChange={(e) => update('dateDebutContrat', e.target.value)}
                />
              </Field>
              <Field label="Date fin (renouvellement)">
                <Input
                  className="rounded-xl"
                  type="date"
                  value={form.dateFinContrat}
                  onChange={(e) => update('dateFinContrat', e.target.value)}
                />
              </Field>
            </div>
            <Field label="Date de churn notice (sinon calculée à fin de contrat – 90 j)">
              <Input
                className="rounded-xl"
                type="date"
                value={form.dateChurnNotice}
                onChange={(e) => update('dateChurnNotice', e.target.value)}
              />
            </Field>
          </Section>

          {/* ── Financier ──────────────────────────────────────────────── */}
          <Section title="Financier">
            <Field label="ARR (€)">
              <Input
                className="rounded-xl"
                type="number"
                min={0}
                placeholder="42000"
                value={form.arr}
                onChange={(e) => update('arr', e.target.value)}
              />
            </Field>
          </Section>

          {/* ── Licences ───────────────────────────────────────────────── */}
          <Section title="Licences">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Utilisées">
                <Input
                  className="rounded-xl"
                  type="number"
                  min={0}
                  placeholder="320"
                  value={form.licUsed}
                  onChange={(e) => update('licUsed', e.target.value)}
                />
              </Field>
              <Field label="Total contractuel">
                <Input
                  className="rounded-xl"
                  type="number"
                  min={0}
                  placeholder="350"
                  value={form.licTotal}
                  onChange={(e) => update('licTotal', e.target.value)}
                />
              </Field>
            </div>
          </Section>

          {/* ── Tokens / LT ────────────────────────────────────────────── */}
          <Section title="Tokens / LT">
            <div className="grid grid-cols-3 gap-3">
              <Field label="Consommés">
                <Input
                  className="rounded-xl"
                  type="number"
                  min={0}
                  value={form.tkConsumed}
                  onChange={(e) => update('tkConsumed', e.target.value)}
                />
              </Field>
              <Field label="Alloués">
                <Input
                  className="rounded-xl"
                  type="number"
                  min={0}
                  value={form.tkAllocated}
                  onChange={(e) => update('tkAllocated', e.target.value)}
                />
              </Field>
              <Field label="Unité">
                <Select value={form.tkUnit} onValueChange={(v) => update('tkUnit', v as 'LT' | 'tokens')}>
                  <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {TOKEN_UNITS.map((u) => (
                      <SelectItem key={u} value={u}>{u}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </div>
            <Field label="LT par personne / an (info Holistique)">
              <Input
                className="rounded-xl"
                type="number"
                min={0}
                placeholder="50"
                value={form.ltPerUser}
                onChange={(e) => update('ltPerUser', e.target.value)}
              />
            </Field>
          </Section>

          {/* ── Formule + modules ──────────────────────────────────────── */}
          <Section title="Formule & modules">
            <Field label="Formule contractuelle">
              <Select value={form.formule} onValueChange={(v) => update('formule', v as FormuleTeale)}>
                <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {FORMULES.map((f) => (
                    <SelectItem key={f} value={f}>{f}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            <div className="space-y-2">
              <ModuleCheckbox label="JOY déployé"        checked={form.joy} onChange={(v) => update('joy', v)} />
              <ModuleCheckbox label="Call d'orientation" checked={form.callOrientation} onChange={(v) => update('callOrientation', v)} />
              <ModuleCheckbox label="Pulse"              checked={form.pulse} onChange={(v) => update('pulse', v)} />
            </div>
          </Section>

          {/* ── Performance ────────────────────────────────────────────── */}
          <Section title="Performance">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Taux d'activation (%)">
                <Input
                  className="rounded-xl"
                  type="number"
                  min={0}
                  max={100}
                  placeholder="38"
                  value={form.activationRate}
                  onChange={(e) => update('activationRate', e.target.value)}
                />
              </Field>
              <Field label="Health score (0-100)">
                <Input
                  className="rounded-xl"
                  type="number"
                  min={0}
                  max={100}
                  placeholder="75"
                  value={form.healthScore}
                  onChange={(e) => update('healthScore', e.target.value)}
                />
              </Field>
            </div>
          </Section>

          <DialogFooter>
            <button type="button" className="teale-btn" onClick={onClose}>Annuler</button>
            <button type="submit" className="teale-btn teale-btn-primary">
              Enregistrer
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// ─── Sous-composants ────────────────────────────────────────────────────────

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2.5">
      <p className="text-[10px] uppercase tracking-[0.08em] text-ink-muted font-bold">
        {title}
      </p>
      {children}
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-xs font-bold text-ink-soft uppercase tracking-wide">
        {label}
      </label>
      <div className="mt-1">{children}</div>
    </div>
  )
}

function ModuleCheckbox({
  label, checked, onChange,
}: {
  label: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <label className="flex items-center gap-2 text-sm text-ink-soft cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 rounded border-teale-border-strong accent-[#1A2433]"
      />
      {label}
    </label>
  )
}

// ─── Helpers ────────────────────────────────────────────────────────────────

function parseNumber(s: string): number | undefined {
  if (s.trim() === '') return undefined
  const n = Number(s)
  return Number.isFinite(n) ? n : undefined
}
