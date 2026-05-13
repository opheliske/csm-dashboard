import { useMemo } from 'react'
import { useClients } from '../../../../hooks/useClients'
import { useAteliers } from '../../../../hooks/useAteliers'
import { useWorkshops } from '../../hooks/useWorkshops'
import type { Workshop } from '../../types'
import type { NiveauSante } from '../../../../types'

export interface WorkshopRecommendation {
  workshop: Workshop
  reason: string
  context?: string
}

// Mapping santeActuelle → catégorie/slug recommandé (heuristique simple)
const RECO_BY_SANTE: Record<NiveauSante, { slug: string; reason: string; context?: string }[]> = {
  'À risque': [
    { slug: 'reflexe-premiers-gestes-sante-mentale', reason: "Plusieurs signaux faibles détectés ce trimestre", context: "Outille vos managers face aux situations à risque." },
    { slug: 'comprendre-se-proteger-epuisement-professionnel', reason: 'Niveau de stress élevé observé', context: 'Permet de prévenir le burn-out collectivement.' },
  ],
  'À surveiller': [
    { slug: 'apprendre-a-gerer-son-stress', reason: 'Stress élevé ce trimestre', context: "Donne les bons réflexes pour réguler la pression du quotidien." },
    { slug: '5-astuces-apaiser-charge-mentale', reason: 'Charge mentale en hausse', context: "Cinq leviers concrets que vos collaborateurs peuvent appliquer dès la semaine prochaine." },
  ],
  'Bon': [
    { slug: 'cohesion-equipe', reason: 'Maintenez la dynamique collective', context: "Renforce les 4 piliers de la cohésion : entraide, communication, collaboration, convivialité." },
    { slug: 'maitriser-art-feedback', reason: 'Idéal en amont des entretiens annuels', context: "Installe une culture du feedback constructif dans vos équipes." },
  ],
  'Excellent': [
    { slug: 'muscler-son-optimisme', reason: 'Capitalisez sur votre dynamique positive', context: "Un atelier feel-good qui ancre les bénéfices dans la durée." },
    { slug: 'identifier-ses-forces', reason: "Renforcez l'engagement", context: "Aide chacun à mobiliser ses forces au quotidien." },
  ],
}

export function useWorkshopRecommendation(clientId: string | undefined): WorkshopRecommendation | null {
  const { getClient } = useClients()
  const { getForClient } = useAteliers()
  const { findBySlug } = useWorkshops()

  return useMemo(() => {
    if (!clientId) return null
    const client = getClient(clientId)
    if (!client) return null

    // Sujets déjà demandés/réalisés → ne pas reproposer
    const alreadyTopics = new Set(getForClient(clientId).map((a) => a.topic.toLowerCase()))

    const candidates = RECO_BY_SANTE[client.santeActuelle] ?? []
    for (const c of candidates) {
      const w = findBySlug(c.slug)
      if (!w) continue
      if (alreadyTopics.has(w.title.toLowerCase())) continue
      return { workshop: w, reason: c.reason, context: c.context }
    }
    // Fallback : premier candidat même si déjà demandé (mieux que rien)
    const first = candidates[0]
    if (first) {
      const w = findBySlug(first.slug)
      if (w) return { workshop: w, reason: first.reason, context: first.context }
    }
    return null
  }, [clientId, getClient, getForClient, findBySlug])
}
