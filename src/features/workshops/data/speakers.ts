import type { WorkshopSpeaker } from '../types'

export const WORKSHOP_SPEAKERS: WorkshopSpeaker[] = [
  { id: 'larissa-kalisch',       name: 'Larissa Kalisch' },
  { id: 'berenice-lefevre',      name: 'Bérénice Lefevre' },
  { id: 'ambre-sanchez-valero',  name: 'Ambre Sanchez Valero' },
  { id: 'victoire-oeschlin',     name: 'Victoire Oeschlin' },
  { id: 'milija-simlesa',        name: 'Milija Simlesa' },
  { id: 'carola-gawehn',         name: 'Carola Gawehn' },
  { id: 'adrien-bournas',        name: 'Adrien Bournas' },
  { id: 'cora-von-hammerstein',  name: 'Cora Von Hammerstein' },
  { id: 'nina-harren',           name: 'Nina Harren' },
  { id: 'virginie-delhove',      name: 'Virginie Delhove' },
  { id: 'priscille-d-arexy',     name: "Priscille D'Arexy" },
  { id: 'lawrence-bru',          name: 'Lawrence Bru' },
  { id: 'larisa-ribot',          name: 'Larisa Ribot' },
  { id: 'emilie-de-bueil',       name: 'Emilie De Bueil' },
  { id: 'danae-holler',          name: 'Danaë Holler' },
  { id: 'philippe-beaulieu',     name: 'Dr Philippe Beaulieu', remoteOnly: true },
  { id: 'cecile-pichon',         name: 'Cécile Pichon' },
  { id: 'marta-galan-cambon',    name: 'Marta Galan Cambon' },
  { id: 'valentin-spitz',        name: 'Valentin Spitz' },
  { id: 'ophelie-segade',        name: 'Ophélie Segade' },
  { id: 'pascal-gautier',        name: 'Pascal Gautier' },
]

export function getSpeaker(id: string): WorkshopSpeaker | undefined {
  return WORKSHOP_SPEAKERS.find((s) => s.id === id)
}

/** Initiales 2 lettres ("Dr Philippe Beaulieu" → "PB"). */
export function speakerInitials(name: string): string {
  const cleaned = name.replace(/^Dr\.?\s+/i, '').trim()
  const parts = cleaned.split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}
