import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { ToastContainer } from '../ui/toast'
import { useToast } from '../../hooks/useToast'
import { createContext, useContext, useState, useCallback } from 'react'
import { CelebrationOverlay } from '../CelebrationOverlay'
import type { Celebration } from '../CelebrationOverlay'

interface ToastContextValue {
  addToast: (message: string, variant?: 'success' | 'error' | 'info') => void
  celebrate: (c: Celebration) => void
}

export const ToastContext = createContext<ToastContextValue>({
  addToast: () => {},
  celebrate: () => {},
})

export function useAppToast() {
  return useContext(ToastContext)
}

export function Layout() {
  const { toasts, addToast, removeToast } = useToast()
  const [celebration, setCelebration] = useState<Celebration | null>(null)

  const celebrate = useCallback((c: Celebration) => setCelebration(c), [])
  const onCelebrationDone = useCallback(() => setCelebration(null), [])

  return (
    <ToastContext.Provider value={{ addToast, celebrate }}>
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto md:pl-60">
          <div className="min-h-full p-4 md:p-8">
            <Outlet />
          </div>
        </main>
      </div>
      <ToastContainer toasts={toasts} onRemove={removeToast} />
      <CelebrationOverlay celebration={celebration} onDone={onCelebrationDone} />
    </ToastContext.Provider>
  )
}
