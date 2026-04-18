export function removeAccents(str: string): string {
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
}

export function normalizeText(str: string): string {
  return removeAccents(str.trim().replace(/\s+/g, ' ').toLowerCase())
}

export function toUrlSlug(str: string): string {
  return removeAccents(str)
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
}
