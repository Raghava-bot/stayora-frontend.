import {
  createContext,
  useContext,
  useState,
  useRef,
  useEffect
} from 'react'

const ToastContext = createContext(null)

function ToastProvider({ children }) {

  const [toast, setToast] = useState(null)
  const timerRef = useRef(null)

  const showToast = (message, type = "success") => {

    if (timerRef.current) {
      clearTimeout(timerRef.current)
    }

    setToast({
      message,
      type,
      id: Date.now()
    })

    timerRef.current = setTimeout(() => {
      setToast(null)
    }, 3000)

  }

  useEffect(() => {
    return () => clearTimeout(timerRef.current)
  }, [])

  return (
    <ToastContext.Provider value={{ showToast }}>

      {children}

      {toast && (
        <div
          key={toast.id}
          className={`toast-notification ${toast.type}`}
        >
          <span>
            {toast.type === "success" ? "✓" : "✕"}
          </span>

          <p>{toast.message}</p>

          <button onClick={() => setToast(null)}>
            ×
          </button>
        </div>
      )}

    </ToastContext.Provider>
  )
}

function useToast() {
  return useContext(ToastContext)
}

export { ToastProvider, useToast }