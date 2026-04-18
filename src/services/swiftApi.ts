import axios from 'axios'

export interface SwiftProduct {
  productId: string
  productName: string
  imageUrl: string
  price: number | null
  linkText: string
  found: boolean
}

interface VtexProduct {
  productId: string
  productName: string
  linkText: string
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

function normalizeQuery(name: string): string {
  return name.trim().replace(/\s+/g, ' ')
}

async function searchProduct(rawName: string): Promise<SwiftProduct> {
  const query = normalizeQuery(rawName)
  const encodedQuery = encodeURIComponent(query)

  try {
    const { data } = await axios.get<VtexProduct[]>(
      `/swift/api/catalog_system/pub/products/search?ft=${encodedQuery}&_from=0&_to=2`,
      {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        timeout: 10000,
      }
    )

    if (!data || data.length === 0) {
      return notFound(rawName)
    }

    const product = data[0]
    const item = product.items?.[0]
    const imageUrl = item?.images?.[0]?.imageUrl ?? ''
    const offer = item?.sellers?.[0]?.commertialOffer
    const price = offer?.AvailableQuantity > 0 ? offer.Price : null

    // Use HTTPS for product images
    const secureImage = imageUrl.replace(/^http:\/\//i, 'https://')

    return {
      productId: product.productId,
      productName: product.productName,
      imageUrl: secureImage,
      price,
      linkText: product.linkText,
      found: true,
    }
  } catch {
    return notFound(rawName)
  }
}

function notFound(name: string): SwiftProduct {
  return {
    productId: '',
    productName: name,
    imageUrl: '',
    price: null,
    linkText: '',
    found: false,
  }
}

export async function fetchProducts(productNames: string[]): Promise<SwiftProduct[]> {
  // Parallel requests with concurrency limit to avoid rate-limiting
  const CONCURRENCY = 4
  const results: SwiftProduct[] = []

  for (let i = 0; i < productNames.length; i += CONCURRENCY) {
    const batch = productNames.slice(i, i + CONCURRENCY)
    const batchResults = await Promise.all(batch.map(searchProduct))
    results.push(...batchResults)
  }

  return results
}
