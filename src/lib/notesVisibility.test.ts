import { describe, it, expect } from 'vitest'
import { getPortalNotes, isNoteVisibleToClient } from './notesVisibility'
import type { Note } from '../types'

const SAMPLE_NOTE: Note = {
  id: 'note-1',
  date: '2026-05-04',
  auteur: 'Sophie Lambert',
  contenu: 'Marie est tendue, churn possible',
  phase: 'Run',
  tags: ['Risque', 'Run'],
}

describe('notesVisibility — toutes notes privées (Phase 5)', () => {
  describe('getPortalNotes', () => {
    it('retourne [] quand on passe une note', () => {
      expect(getPortalNotes([SAMPLE_NOTE])).toEqual([])
    })

    it('retourne [] avec plusieurs notes (incluant celles taggées sensibles)', () => {
      const notes: Note[] = [
        SAMPLE_NOTE,
        { ...SAMPLE_NOTE, id: 'note-2', tags: ['QBR'] },
        { ...SAMPLE_NOTE, id: 'note-3', contenu: 'Atelier prévu en juin' },
      ]
      expect(getPortalNotes(notes)).toEqual([])
    })

    it('retourne [] sur tableau vide', () => {
      expect(getPortalNotes([])).toEqual([])
    })
  })

  describe('isNoteVisibleToClient', () => {
    it('renvoie false pour toute note (jamais exposée côté client)', () => {
      expect(isNoteVisibleToClient(SAMPLE_NOTE)).toBe(false)
    })

    it('renvoie false même pour une note sans tags ni contenu sensible', () => {
      const benign: Note = {
        id: 'note-x',
        date: '2026-05-04',
        auteur: 'CSM',
        contenu: 'RAS',
        phase: 'Onboarding',
      }
      expect(isNoteVisibleToClient(benign)).toBe(false)
    })
  })
})
