import { useCallback, useMemo } from 'react'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { generateId } from '../../lib/utils'
import { DEMO_CHAT } from './demoChat'
import type { ChatAuthorType, ChatMessage } from './types'

const STORAGE_KEY = 'teale-client-chat'

export interface SendInput {
  authorType: ChatAuthorType
  authorId: string
  authorName: string
  content: string
}

export function useClientChat(clientId: string | undefined) {
  const [all, setAll] = useLocalStorage<ChatMessage[]>(STORAGE_KEY, DEMO_CHAT)

  const messages = useMemo(
    () => clientId
      ? all.filter((m) => m.clientId === clientId).sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      : [],
    [all, clientId]
  )

  const send = useCallback(
    (input: SendInput): ChatMessage | null => {
      if (!clientId) return null
      const text = input.content.trim()
      if (!text) return null
      const msg: ChatMessage = {
        id: `msg-${generateId()}`,
        clientId,
        authorType: input.authorType,
        authorId: input.authorId,
        authorName: input.authorName,
        content: text,
        createdAt: new Date().toISOString(),
      }
      setAll((prev) => [...prev, msg])
      return msg
    },
    [clientId, setAll]
  )

  /** Marque comme lus tous les messages reçus par `viewer`. */
  const markAllReadBy = useCallback(
    (viewer: ChatAuthorType) => {
      if (!clientId) return
      const now = new Date().toISOString()
      setAll((prev) => prev.map((m) => {
        if (m.clientId !== clientId) return m
        if (m.authorType === viewer) return m   // ses propres messages, rien à marquer
        if (viewer === 'csm'    && !m.readByCsmAt)    return { ...m, readByCsmAt: now }
        if (viewer === 'client' && !m.readByClientAt) return { ...m, readByClientAt: now }
        return m
      }))
    },
    [clientId, setAll]
  )

  /** Compte les messages non lus PAR `viewer` (envoyés par l'autre côté). */
  const unreadCount = useMemo(() => (viewer: ChatAuthorType): number => {
    if (!clientId) return 0
    return messages.filter((m) => {
      if (m.authorType === viewer) return false
      return viewer === 'csm' ? !m.readByCsmAt : !m.readByClientAt
    }).length
  }, [messages, clientId])

  return { messages, send, markAllReadBy, unreadCount }
}

/** Compte global des conversations avec messages non lus (pour la sidebar CSM). */
export function useUnreadChatBadge(viewer: ChatAuthorType): number {
  const [all] = useLocalStorage<ChatMessage[]>(STORAGE_KEY, DEMO_CHAT)
  return useMemo(() => all.filter((m) => {
    if (m.authorType === viewer) return false
    return viewer === 'csm' ? !m.readByCsmAt : !m.readByClientAt
  }).length, [all, viewer])
}

/** Compte des non-lus pour un client donné (par l'autre côté). */
export function useUnreadCountFor(clientId: string, viewer: ChatAuthorType): number {
  const [all] = useLocalStorage<ChatMessage[]>(STORAGE_KEY, DEMO_CHAT)
  return useMemo(() => all.filter((m) => {
    if (m.clientId !== clientId) return false
    if (m.authorType === viewer) return false
    return viewer === 'csm' ? !m.readByCsmAt : !m.readByClientAt
  }).length, [all, clientId, viewer])
}
