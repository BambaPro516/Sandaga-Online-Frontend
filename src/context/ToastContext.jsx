import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { CheckCircle2, Heart, ShoppingCart, Info, X } from 'lucide-react'

const ToastContext = createContext(null)

// Visual presets per toast variant: icon + accent color + soft icon background
// + a top accent bar that makes the toast read at a glance.
const VARIANTS = {
  cart: { Icon: ShoppingCart, accent: 'text-primary', ring: 'bg-primary/10', bar: 'bg-primary' },
  wishlist: { Icon: Heart, accent: 'text-accent', ring: 'bg-accent/10', bar: 'bg-accent', fill: true },
  success: { Icon: CheckCircle2, accent: 'text-success', ring: 'bg-success/10', bar: 'bg-success' },
  info: { Icon: Info, accent: 'text-gray-500 dark:text-gray-400', ring: 'bg-gray-500/10', bar: 'bg-gray-400' },
}

const DEFAULT_DURATION = 3000

function ToastItem({ toast, onClose }) {
  const v = VARIANTS[toast.variant] || VARIANTS.success
  const { Icon } = v
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-auto relative overflow-hidden flex items-center gap-3 rounded-2xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-2xl ring-1 ring-black/5 pl-4 pr-2.5 py-3.5 animate-toast-in"
    >
      <span className={`absolute inset-x-0 top-0 h-1 ${v.bar}`} />
      <span className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${v.ring}`}>
        <Icon size={20} className={v.accent} fill={v.fill ? 'currentColor' : 'none'} />
      </span>
      <p className="flex-1 text-[15px] font-semibold text-gray-800 dark:text-gray-100">
        {toast.message}
      </p>
      <button
        type="button"
        onClick={onClose}
        className="shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        aria-label="Close"
      >
        <X size={15} />
      </button>
    </div>
  )
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const idRef = useRef(0)
  const timers = useRef(new Map())

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
    const tm = timers.current.get(id)
    if (tm) {
      clearTimeout(tm)
      timers.current.delete(id)
    }
  }, [])

  const showToast = useCallback(
    (message, variant = 'success', duration = DEFAULT_DURATION) => {
      const id = ++idRef.current
      setToasts((prev) => [...prev, { id, message, variant }])
      const tm = setTimeout(() => dismiss(id), duration)
      timers.current.set(id, tm)
      return id
    },
    [dismiss],
  )

  // Clear any pending timers on unmount.
  useEffect(() => {
    const map = timers.current
    return () => {
      map.forEach((tm) => clearTimeout(tm))
      map.clear()
    }
  }, [])

  const value = useMemo(() => ({ showToast, dismiss }), [showToast, dismiss])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed z-[100] top-4 inset-x-4 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 flex flex-col items-center gap-2 sm:w-full sm:max-w-md pointer-events-none">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onClose={() => dismiss(toast.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}
