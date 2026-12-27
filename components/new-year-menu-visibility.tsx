'use client'

import { useSyncExternalStore, type ReactNode } from 'react'
import { isNewYearMenuActive, NEW_YEAR_MENU_END } from '@/lib/seasonal-events'

function subscribeToExpiry(notify: () => void) {
  let timeout: ReturnType<typeof setTimeout> | undefined
  function schedule() {
    const remaining = NEW_YEAR_MENU_END - Date.now()
    if (remaining > 0) {
      timeout = setTimeout(() => { notify(); schedule() }, Math.min(remaining, 2_147_483_647))
    }
  }
  schedule()
  // Recheck quand l'onglet est réveillé, même après un séjour en arrière-plan.
  document.addEventListener('visibilitychange', notify)
  return () => {
    if (timeout !== undefined) clearTimeout(timeout)
    document.removeEventListener('visibilitychange', notify)
  }
}

/** Le HTML ISR contient la date réelle au rendu ; le client retire à 02h00 heure de Paris
 * même lorsque le HTML mis en cache jusqu'à la régénération est encore présent. */
export function useNewYearActive(initialActive: boolean) {
  return useSyncExternalStore(subscribeToExpiry, isNewYearMenuActive, () => initialActive)
}

export function NewYearMenuVisibility({ initialActive, children, fallback = null }: { initialActive: boolean; children: ReactNode; fallback?: ReactNode }) {
  const active = useNewYearActive(initialActive)
  return active ? children : fallback
}
