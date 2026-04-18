import type { SwiftProduct } from '../services/swiftApi'

const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

interface ProductCardProps {
  product: SwiftProduct
}

export function ProductCard({ product }: ProductCardProps) {
  const productUrl = product.found
    ? `https://www.swift.com.br/${product.linkText}/p`
    : undefined

  return (
    <article className={`product-card ${!product.found ? 'not-found' : ''}`}>
      <div className="card-liquid-layer" aria-hidden="true" />

      <div className="card-image-wrap">
        {product.found && product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.productName}
            className="card-image"
            loading="lazy"
            onError={(e) => {
              const img = e.currentTarget
              img.style.display = 'none'
              img.parentElement?.classList.add('no-image')
            }}
          />
        ) : (
          <div className="card-image-placeholder">
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
              <rect x="8" y="12" width="32" height="24" rx="3" stroke="currentColor" strokeWidth="1.5" fill="none" opacity="0.4"/>
              <circle cx="18" cy="20" r="3" stroke="currentColor" strokeWidth="1.5" opacity="0.4"/>
              <path d="M8 32L16 24L22 30L30 22L40 32" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" opacity="0.4"/>
            </svg>
          </div>
        )}

        {!product.found && (
          <div className="card-badge-notfound">Não encontrado</div>
        )}
      </div>

      <div className="card-body">
        <h3 className="card-name" title={product.productName}>
          {product.productName}
        </h3>

        {product.found ? (
          <div className="card-footer">
            <span className="card-price">
              {product.price !== null ? BRL.format(product.price) : 'Indisponível'}
            </span>
            {productUrl && (
              <a
                href={productUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="card-link"
                aria-label={`Ver ${product.productName} no Swift`}
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                  <path d="M2 7H12M8 3L12 7L8 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Ver produto
              </a>
            )}
          </div>
        ) : (
          <p className="card-not-found-msg">Produto não localizado no catálogo Swift</p>
        )}
      </div>
    </article>
  )
}

export function ProductCardSkeleton() {
  return (
    <article className="product-card skeleton" aria-label="Carregando produto...">
      <div className="card-liquid-layer" aria-hidden="true" />
      <div className="card-image-wrap skeleton-image" />
      <div className="card-body">
        <div className="skeleton-line long" />
        <div className="skeleton-line short" />
      </div>
    </article>
  )
}
