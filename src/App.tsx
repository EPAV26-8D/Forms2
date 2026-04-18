import { useState, useCallback, useEffect } from 'react'
import { FileUpload } from './components/FileUpload'
import { ProductGrid } from './components/ProductGrid'
import { extractProductFromModelo } from './utils/excelParser'
import { fetchProducts } from './services/swiftApi'
import type { SwiftProduct } from './services/swiftApi'

type AppState = 'idle' | 'parsing' | 'fetching' | 'done' | 'error'

export default function App() {
  const [state, setState] = useState<AppState>('idle')
  const [products, setProducts] = useState<SwiftProduct[]>([])
  const [error, setError] = useState<string | null>(null)
  const [fileName, setFileName] = useState<string | null>(null)
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light')
  }, [isDark])

  const handleFile = useCallback(async (file: File) => {
    setError(null)
    setProducts([])
    setFileName(file.name)
    setState('parsing')

    let productName: string
    try {
      productName = await extractProductFromModelo(file)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao ler o arquivo Excel.')
      setState('error')
      return
    }

    setState('fetching')

    try {
      const results = await fetchProducts([productName])
      setProducts(results)
      setState('done')
    } catch {
      setError('Erro ao buscar produtos no swift.com.br. Verifique sua conexão.')
      setState('error')
    }
  }, [])

  const reset = () => {
    setState('idle')
    setProducts([])
    setError(null)
    setFileName(null)
  }

  const isLoading = state === 'parsing' || state === 'fetching'
  const showGrid = state === 'fetching' || state === 'done'

  return (
    <div className="app">
      <div className="bg-orbs" aria-hidden="true">
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
      </div>

      <header className="app-header">
        <div className="header-inner">
          <div className="header-brand">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <circle cx="16" cy="16" r="16" fill="url(#hLogoGrad)" />
              <path d="M10 20L16 11L22 20H18.5V23H13.5V20H10Z" fill="white" fillOpacity="0.9"/>
              <defs>
                <linearGradient id="hLogoGrad" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#2563eb"/>
                  <stop offset="1" stopColor="#0ea5e9"/>
                </linearGradient>
              </defs>
            </svg>
            <span className="header-brand-name">Swift Catálogo</span>
          </div>

          <div className="header-actions">
            {fileName && state !== 'idle' && (
              <span className="header-filename">{fileName}</span>
            )}
            {state !== 'idle' && (
              <button className="btn-ghost" onClick={reset}>
                Nova busca
              </button>
            )}
            <button
              className="btn-ghost theme-toggle"
              onClick={() => setIsDark((d) => !d)}
              aria-label={isDark ? 'Ativar modo claro' : 'Ativar modo escuro'}
              title={isDark ? 'Modo claro' : 'Modo escuro'}
            >
              {isDark ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle cx="12" cy="12" r="5" stroke="currentColor" strokeWidth="2"/>
                  <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="app-main">
        {(state === 'idle' || state === 'parsing') && (
          <FileUpload onFile={handleFile} loading={isLoading} />
        )}

        {state === 'error' && (
          <div className="error-panel glass-panel">
            <div className="error-icon" aria-hidden="true">
              <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                <circle cx="24" cy="24" r="22" stroke="#ef4444" strokeWidth="2" fill="none" opacity="0.3"/>
                <path d="M24 14V26M24 32V34" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round"/>
              </svg>
            </div>
            <h2 className="error-title">Algo deu errado</h2>
            <p className="error-msg">{error}</p>
            <button className="btn-primary" onClick={reset}>
              Tentar novamente
            </button>
          </div>
        )}

        {showGrid && (
          <>
            {state === 'fetching' && (
              <div className="fetch-status glass-panel">
                <div className="spinner small" />
                <span>Buscando produto no swift.com.br...</span>
              </div>
            )}
            <ProductGrid
              products={products}
              loading={state === 'fetching'}
              skeletonCount={1}
            />
          </>
        )}
      </main>

      <footer className="app-footer">
        <span>Dados obtidos via catálogo público swift.com.br</span>
      </footer>
    </div>
  )
}
