import { useCommKits } from '../features/comm-kits/hooks/useCommKits'

/**
 * @deprecated — adapter de transition. Préférer `useCommKits()` directement.
 *
 * Ce hook délègue à `useCommKits` pour préserver les appels existants
 * (`kits`, `getKit`) sans toucher tous les consommateurs en une fois.
 * Le modèle retourné est désormais `CommKit` (et non plus l'ancien `CatalogueKit`).
 */
export function useCatalogueKits() {
  const { kits, findById } = useCommKits()
  return { kits, getKit: findById }
}
