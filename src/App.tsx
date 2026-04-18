import { useState, useCallback } from 'react'
import { FileUpload } from './components/FileUpload'
import { ProductGrid } from './components/ProductGrid'
import { extractProductsFromC26 } from './utils/excelParser'
import { fetchProducts } from './services/swiftApi'
import type { SwiftProduct } from './services/swiftApi'

type AppState = 'idle' | 'parsing' | 'fetching' | 'done' | 'error'

export default function App() {
  const [state, setState] = useState<AppState>('idle')
  const [products, setProducts] = useState<SwiftProduct[]>([])
  const [error, setError] = useState<string | null>(null)
  const [productCount, setProductCount] = useState(0)
  const [fileName, setFileName] = useState<string | null>(null)

  const handleFile = useCallback(async (file: File) => {
    setError(null)
    setProducts([])
    setFileName(file.name)
    setState('parsing')

    let productNames: string[]
    try {
      productNames = await extractProductsFromC26(file)
      if (productNames.length === 0) {
        throw new Error('A lista de produtos da célula C26 está vazia.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao ler o arquivo Excel.')
      setState('error')
      return
    }

    setProductCount(productNames.length)
    setState('fetching')

    try {
      const results = await fetchProducts(productNames)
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
    setProductCount(0)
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

          {state !== 'idle' && (
            <div className="header-actions">
              {fileName && (
                <span className="header-filename">{fileName}</span>
              )}
              <button className="btn-ghost" onClick={reset}>
                Nova busca
              </button>
            </div>
          )}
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
                <span>
                  Buscando {productCount} produto{productCount !== 1 ? 's' : ''} no swift.com.br...
                </span>
              </div>
            )}
            <ProductGrid
              products={products}
              loading={state === 'fetching'}
              skeletonCount={productCount || 6}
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
