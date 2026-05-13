import { useCallback } from 'react'
import { useLocalStorage } from './useLocalStorage'
import { DEMO_ATELIERS } from '../data/demoAteliers'
import { generateId } from '../lib/utils'
import {
  validateProposalsList,
  getCancellationPolicy,
  type CancellationDecision,
} from '../features/ateliers/atelierRules'
import { createLivestormEvent } from '../services/livestorm'
import { notifyCareTeam } from '../services/notifications'
import type {
  Atelier,
  AtelierProposal,
  AtelierComment,
  AtelierAuthorType,
  AtelierFormat,
  Client,
} from '../types'

const STORAGE_KEY = 'teale-csm-ateliers'

export interface NewAtelierInput {
  clientId: string
  topic: string
  description?: string
  format: AtelierFormat
  duration: number
  expectedParticipants?: number
  proposals: { date: string; startTime: string; endTime: string }[]
}

export interface NewProposalInput {
  date: string
  startTime: string
  endTime: string
}

export interface AddCommentInput {
  authorId: string
  authorName: string
  authorType: AtelierAuthorType
  message: string
}

export function useAteliers() {
  const [ateliers, setAteliers] = useLocalStorage<Atelier[]>(STORAGE_KEY, DEMO_ATELIERS)

  const getById = useCallback(
    (id: string) => ateliers.find((a) => a.id === id),
    [ateliers]
  )

  const getForClient = useCallback(
    (clientId: string) => ateliers.filter((a) => a.clientId === clientId),
    [ateliers]
  )

  /**
   * Crée une demande d'atelier avec 1 à 4 dates proposées.
   * Applique la règle 30 jours sur chaque date (lève une erreur si KO).
   */
  const createAtelier = useCallback(
    (input: NewAtelierInput, proposedBy: AtelierAuthorType = 'client'): Atelier => {
      const validation = validateProposalsList(input.proposals)
      if (!validation.ok) {
        throw new Error(validation.reason ?? 'Propositions invalides')
      }
      const now = new Date().toISOString()
      const newAtelier: Atelier = {
        id: `at-${generateId()}`,
        clientId: input.clientId,
        topic: input.topic,
        description: input.description,
        format: input.format,
        duration: input.duration,
        expectedParticipants: input.expectedParticipants,
        status: 'pending-date',
        proposals: input.proposals.map((p) => ({
          id: `pr-${generateId()}`,
          date: p.date,
          startTime: p.startTime,
          endTime: p.endTime,
          proposedBy,
          status: 'pending',
          createdAt: now,
        })),
        comments: [],
        livestormSubscribers: 0,
        createdAt: now,
      }
      setAteliers((prev) => [newAtelier, ...prev])
      return newAtelier
    },
    [setAteliers]
  )

  /** Ajoute une proposition à un atelier existant (validation 30 jours). */
  const addProposal = useCallback(
    (
      atelierId: string,
      input: NewProposalInput,
      proposedBy: AtelierAuthorType = 'client'
    ): AtelierProposal => {
      const validation = validateProposalsList([input])
      if (!validation.ok) {
        throw new Error(validation.reason ?? 'Date invalide')
      }
      const now = new Date().toISOString()
      const newProposal: AtelierProposal = {
        id: `pr-${generateId()}`,
        date: input.date,
        startTime: input.startTime,
        endTime: input.endTime,
        proposedBy,
        status: 'pending',
        createdAt: now,
      }
      setAteliers((prev) =>
        prev.map((a) =>
          a.id === atelierId
            ? { ...a, proposals: [...a.proposals, newProposal] }
            : a
        )
      )
      return newProposal
    },
    [setAteliers]
  )

  /**
   * Le CSM valide une proposition : status passe à 'accepted', les autres en
   * 'rejected', l'atelier passe en 'date-confirmed'.
   * Déclenche notif Care + création LiveStorm (stubs).
   */
  const validateProposal = useCallback(
    async (atelierId: string, proposalId: string, client?: Client): Promise<void> => {
      const target = ateliers.find((a) => a.id === atelierId)
      if (!target) return
      const accepted = target.proposals.find((p) => p.id === proposalId)
      if (!accepted) return

      const now = new Date().toISOString()
      const updatedAtelier: Atelier = {
        ...target,
        status: 'date-confirmed',
        confirmedDate: accepted.date,
        confirmedAt: now,
        proposals: target.proposals.map((p) =>
          p.id === proposalId
            ? { ...p, status: 'accepted' as const }
            : { ...p, status: 'rejected' as const }
        ),
      }

      // Stub : créer l'événement LiveStorm
      try {
        const event = await createLivestormEvent(updatedAtelier)
        updatedAtelier.livestormEventUrl = event.url
      } catch (err) {
        if (typeof console !== 'undefined') console.warn('[livestorm] échec création', err)
      }

      // Stub : notifier l'équipe Care
      if (client) {
        try {
          await notifyCareTeam(updatedAtelier, client)
          updatedAtelier.careTeamNotifiedAt = now
        } catch (err) {
          if (typeof console !== 'undefined') console.warn('[care] échec notif', err)
        }
      }

      setAteliers((prev) => prev.map((a) => (a.id === atelierId ? updatedAtelier : a)))
    },
    [ateliers, setAteliers]
  )

  /** Refuse une proposition (passe en 'rejected', l'atelier reste 'pending-date'). */
  const rejectProposal = useCallback(
    (atelierId: string, proposalId: string) => {
      setAteliers((prev) =>
        prev.map((a) =>
          a.id !== atelierId
            ? a
            : {
                ...a,
                proposals: a.proposals.map((p) =>
                  p.id === proposalId ? { ...p, status: 'rejected' as const } : p
                ),
              }
        )
      )
    },
    [setAteliers]
  )

  /** Annule l'atelier — l'appelant doit avoir vérifié la politique (forbidden). */
  const cancelAtelier = useCallback(
    (atelierId: string, reason?: string): CancellationDecision | null => {
      const target = ateliers.find((a) => a.id === atelierId)
      if (!target || !target.confirmedDate) return null
      const decision = getCancellationPolicy(target.confirmedDate)
      if (decision.policy === 'forbidden') return decision

      setAteliers((prev) =>
        prev.map((a) =>
          a.id !== atelierId
            ? a
            : {
                ...a,
                status: 'cancelled' as const,
                cancelledAt: new Date().toISOString(),
                cancelReason: reason,
                countsAgainstQuota: decision.countsAgainstQuota,
              }
        )
      )
      return decision
    },
    [ateliers, setAteliers]
  )

  /** Ajoute un commentaire au fil de discussion. */
  const addComment = useCallback(
    (atelierId: string, input: AddCommentInput): AtelierComment => {
      const newComment: AtelierComment = {
        id: `cm-${generateId()}`,
        ...input,
        createdAt: new Date().toISOString(),
      }
      setAteliers((prev) =>
        prev.map((a) =>
          a.id !== atelierId ? a : { ...a, comments: [...a.comments, newComment] }
        )
      )
      return newComment
    },
    [setAteliers]
  )

  /**
   * CSM rejette toutes les propositions pending et envoie une note au client
   * pour solliciter de nouvelles dates. Le commentaire ajouté au thread sert
   * de notification visible côté client.
   */
  const requestNewDates = useCallback(
    (
      atelierId: string,
      message: string,
      csmAuthor: { id: string; name: string }
    ) => {
      const now = new Date().toISOString()
      const noteText = message.trim() || 'Aucune des dates proposées ne convient. Pourriez-vous en proposer d\'autres ?'
      const newComment: AtelierComment = {
        id: `cm-${generateId()}`,
        authorId: csmAuthor.id,
        authorName: csmAuthor.name,
        authorType: 'csm',
        message: noteText,
        createdAt: now,
      }
      setAteliers((prev) =>
        prev.map((a) =>
          a.id !== atelierId
            ? a
            : {
                ...a,
                proposals: a.proposals.map((p) =>
                  p.status === 'pending' ? { ...p, status: 'rejected' as const } : p
                ),
                comments: [...a.comments, newComment],
              }
        )
      )
    },
    [setAteliers]
  )

  /** Associe (ou retire) un kit du catalogue à l'atelier pour la com client. */
  const setCommunicationKit = useCallback(
    (atelierId: string, kitId: string | undefined) => {
      setAteliers((prev) =>
        prev.map((a) => (a.id === atelierId ? { ...a, communicationKitId: kitId } : a))
      )
    },
    [setAteliers]
  )

  /** Définit (ou retire) l'URL du PDF de l'atelier. */
  const setPdf = useCallback(
    (atelierId: string, pdfUrl: string | undefined) => {
      setAteliers((prev) =>
        prev.map((a) => (a.id === atelierId ? { ...a, pdfUrl } : a))
      )
    },
    [setAteliers]
  )

  /** Le client renseigne le feedback post-atelier (participants + texte + note 0-5). */
  const submitFeedback = useCallback(
    (
      atelierId: string,
      input: { actualParticipants: number; feedback: string; rating?: number }
    ) => {
      setAteliers((prev) =>
        prev.map((a) =>
          a.id !== atelierId
            ? a
            : {
                ...a,
                actualParticipants: input.actualParticipants,
                feedback: input.feedback,
                rating: input.rating,
                feedbackSubmittedAt: new Date().toISOString(),
              }
        )
      )
    },
    [setAteliers]
  )

  /** Marque un atelier confirmé comme terminé (CSM). */
  const markAsDone = useCallback(
    (atelierId: string) => {
      setAteliers((prev) =>
        prev.map((a) =>
          a.id !== atelierId || a.status === 'cancelled'
            ? a
            : { ...a, status: 'done' as const }
        )
      )
    },
    [setAteliers]
  )

  return {
    ateliers,
    getById,
    getForClient,
    createAtelier,
    addProposal,
    validateProposal,
    rejectProposal,
    cancelAtelier,
    addComment,
    requestNewDates,
    setCommunicationKit,
    setPdf,
    submitFeedback,
    markAsDone,
  }
}
