import { Outlet } from 'react-router-dom'
import { createContext, useContext } from 'react'
import { Sidebar } from './Sidebar'
import { ToastContainer } from '../ui/toast'
import { useToast } from '../../hooks/useToast'

interface ToastContextValue {
  addToast: (message: string, variant?: 'success' | 'error' | 'info') => void
}

export const ToastContext = createContext<ToastContextValue>({
  addToast: () => {},
})

export function useAppToast() {
  return useContext(ToastContext)
}

export function Layout() {
  const { toasts, addToast, removeToast } = useToast()

  return (
    <ToastContext.Provider value={{ addToast }}>
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto md:pl-60">
          <div className="min-h-full p-4 md:p-8">
            <Outlet />
          </div>
        </main>
      </div>
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </ToastContext.Provider>
  )
}
