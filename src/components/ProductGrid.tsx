import type { SwiftProduct } from '../services/swiftApi'
import { ProductCard, ProductCardSkeleton } from './ProductCard'

interface ProductGridProps {
  products: SwiftProduct[]
  loading: boolean
  skeletonCount?: number
}

export function ProductGrid({ products, loading, skeletonCount = 6 }: ProductGridProps) {
  const foundCount = products.filter((p) => p.found).length

  return (
    <section className="product-section">
      {products.length > 0 && (
        <div className="grid-header">
          <div>
            <h2 className="grid-title">Produtos Encontrados</h2>
            <p className="grid-subtitle">
              {foundCount} de {products.length} produtos localizados no catálogo Swift
            </p>
          </div>
        </div>
      )}

      <div className="product-grid">
        {loading
          ? Array.from({ length: skeletonCount }, (_, i) => (
              <ProductCardSkeleton key={i} />
            ))
          : products.map((product) => (
              <ProductCard key={product.productId || product.productName} product={product} />
            ))}
      </div>
    </section>
  )
}
