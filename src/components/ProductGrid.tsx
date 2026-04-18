import { useState, useMemo } from 'react'
import type { SwiftProduct } from '../services/swiftApi'
import { ProductCard, ProductCardSkeleton } from './ProductCard'

interface ProductGridProps {
  products: SwiftProduct[]
  loading: boolean
  skeletonCount?: number
}

const NOT_FOUND_TAB = 'Não Encontrados'

export function ProductGrid({ products, loading, skeletonCount = 1 }: ProductGridProps) {
  const { groupMap, tabOrder } = useMemo(() => {
    const map = new Map<string, SwiftProduct[]>()
    for (const p of products) {
      const key = p.found ? p.category : NOT_FOUND_TAB
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(p)
    }
    const foundKeys = [...map.keys()]
      .filter((k) => k !== NOT_FOUND_TAB)
      .sort()
    const order = map.has(NOT_FOUND_TAB)
      ? [...foundKeys, NOT_FOUND_TAB]
      : foundKeys
    return { groupMap: map, tabOrder: order }
  }, [products])

  const [activeTab, setActiveTab] = useState<string>('')

  const resolvedTab = tabOrder.includes(activeTab) ? activeTab : tabOrder[0] ?? ''

  const showTabs = !loading && tabOrder.length >= 2
  const foundCount = products.filter((p) => p.found).length
  const currentProducts = groupMap.get(resolvedTab) ?? []

  return (
    <section className="product-section">
      {products.length > 0 && (
        <div className="grid-header">
          <div>
            <h2 className="grid-title">Produtos Encontrados</h2>
            <p className="grid-subtitle">
              {foundCount} de {products.length} produto{products.length !== 1 ? 's' : ''} localizado{products.length !== 1 ? 's' : ''} no catálogo Swift
            </p>
          </div>
        </div>
      )}

      {showTabs && (
        <div className="tabs-bar" role="tablist" aria-label="Categorias">
          {tabOrder.map((tab) => (
            <button
              key={tab}
              role="tab"
              aria-selected={tab === resolvedTab}
              className={`tab-btn${tab === resolvedTab ? ' active' : ''}${tab === NOT_FOUND_TAB ? ' not-found-tab' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
              <span className="tab-count">{groupMap.get(tab)!.length}</span>
            </button>
          ))}
        </div>
      )}

      <div className="product-grid">
        {loading
          ? Array.from({ length: skeletonCount }, (_, i) => (
              <ProductCardSkeleton key={i} />
            ))
          : currentProducts.map((product) => (
              <ProductCard key={product.productId || product.productName} product={product} />
            ))}
      </div>

      {!loading && products.length > 0 && !showTabs && tabOrder[0] === NOT_FOUND_TAB && (
        <p className="no-found-note">Nenhum produto foi localizado no catálogo Swift.</p>
      )}
    </section>
  )
}
