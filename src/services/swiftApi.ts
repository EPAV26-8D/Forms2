import axios from 'axios'
import { normalizeText } from '../utils/normalizer'
import { detectCategory } from '../utils/categoryDetector'

export interface SwiftProduct {
  productId: string
  productName: string
  imageUrl: string
  price: number | null
  linkText: string
  found: boolean
  category: string
}

interface VtexProduct {
  productId: string
  productName: string
  linkText: string
  categories: string[]
  productClusters: Record<string, string>
  items: Array<{
    images: Array<{ imageUrl: string }>
    sellers: Array<{
      commertialOffer: {
        Price: number
        AvailableQuantity: number
      }
    }>
  }>
}

async function attemptSearch(
  displayName: string,
  queryName: string
): Promise<SwiftProduct> {
  const query = normalizeText(queryName)
  const encodedQuery = encodeURIComponent(query)

  try {
    const { data } = await axios.get<VtexProduct[]>(
      `/swift/api/catalog_system/pub/products/search?ft=${encodedQuery}&_from=0&_to=2`,
      {
        headers: { Accept: 'application/json' },
        timeout: 10000,
      }
    )

    if (!data || data.length === 0) return notFound(displayName)

    const product = data[0]
    const item = product.items?.[0]
    const imageUrl = (item?.images?.[0]?.imageUrl ?? '').replace(/^http:\/\//i, 'https://')
    const offer = item?.sellers?.[0]?.commertialOffer
    const price = offer?.AvailableQuantity > 0 ? offer.Price : null
    const category = detectCategory(product.categories ?? [], product.productName)

    return {
      productId: product.productId,
      productName: product.productName,
      imageUrl,
      price,
      linkText: product.linkText,
      found: true,
      category,
    }
  } catch {
    return notFound(displayName)
  }
}

async function searchProduct(rawName: string): Promise<SwiftProduct> {
  // Primary attempt: full normalized name
  const result = await attemptSearch(rawName, rawName)
  if (result.found) return result

  // Fallback: retry with first 3 words only
  const words = rawName.trim().split(/\s+/)
  if (words.length > 3) {
    const shortQuery = words.slice(0, 3).join(' ')
    return attemptSearch(rawName, shortQuery)
  }

  return result
}

function notFound(name: string): SwiftProduct {
  return {
    productId: '',
    productName: name,
    imageUrl: '',
    price: null,
    linkText: '',
    found: false,
    category: 'Outros',
  }
}

export async function fetchProducts(productNames: string[]): Promise<SwiftProduct[]> {
  const CONCURRENCY = 2
  const results: SwiftProduct[] = []

  for (let i = 0; i < productNames.length; i += CONCURRENCY) {
    const batch = productNames.slice(i, i + CONCURRENCY)
    const batchResults = await Promise.all(batch.map(searchProduct))
    results.push(...batchResults)
  }

  return results
}
