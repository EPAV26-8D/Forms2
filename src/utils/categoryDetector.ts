import { normalizeText } from './normalizer'

// Keys are already accent-normalized to match normalizeText() output
const KEYWORD_MAP: Record<string, string[]> = {
  Bovinos: [
    'bife', 'picanha', 'contrafile', 'alcatra', 'costela', 'fraldinha',
    'acem', 'coxao', 'patinho', 'maminha', 'ancho', 'arranhada',
    'boi', 'baby beef', 'assado', 'cupim', 'file mignon', 'entrecote',
  ],
  Aves: [
    'frango', 'pato', 'peru', 'galinha', 'coxa', 'sobrecoxa',
    'peito de frango', 'asa', 'franguinho', 'chester',
  ],
  Suinos: [
    'suino', 'porco', 'lombo', 'costelinha', 'bacon', 'panceta',
    'pernil', 'bisteca', 'toucinho', 'leitao',
  ],
  Linguicas: [
    'linguica', 'salsicha', 'mortadela', 'defumado', 'calabresa',
    'chourico', 'pepperoni', 'paio',
  ],
  Pescados: [
    'peixe', 'salmao', 'atum', 'tilapia', 'camarao', 'bacalhau',
    'merluza', 'sardinha', 'corvina', 'pescado',
  ],
  'Cortes Especiais': [
    'wagyu', 'black angus', 'premium', 'dry aged', 'legado',
    '1855', 'reserva',
  ],
  Aperitivos: [
    'aperitivo', 'nugget', 'empanado', 'frango frito', 'iscas',
    'tira-gosto', 'petisco', 'bolinha',
  ],
  Hortifruti: [
    'legume', 'fruta', 'verdura', 'organico', 'vegetal',
  ],
  'Prontos para Comer': [
    'hamburguer', 'pronto', 'lasanha', 'almondega', 'burger',
    'espetinho', 'croquete', 'pastel', 'quibe',
  ],
  Padaria: ['pao', 'biscoito', 'bolo', 'torta'],
  Mercearia: ['molho', 'tempero', 'conserva', 'azeite', 'vinagre'],
  Bebidas: ['suco', 'agua', 'bebida', 'refrigerante', 'cha', 'isotonico'],
}

const DISPLAY_NAMES: Record<string, string> = {
  Suinos: 'Suínos',
  Linguicas: 'Linguiças',
}

function getDisplayName(key: string): string {
  return DISPLAY_NAMES[key] ?? key
}

export function detectCategory(
  vtexCategories: string[],
  productName: string
): string {
  // Priority 1: match against VTEX category path segments (e.g. "/Bovinos/Bifes/")
  for (const path of vtexCategories) {
    const segments = path.split('/').filter(Boolean)
    if (segments.length > 0) {
      const topLevel = normalizeText(segments[0])
      for (const key of Object.keys(KEYWORD_MAP)) {
        if (normalizeText(key) === topLevel) {
          return getDisplayName(key)
        }
      }
    }
  }

  // Priority 2: keyword matching against normalized product name
  const normalizedName = normalizeText(productName)
  for (const [key, keywords] of Object.entries(KEYWORD_MAP)) {
    for (const kw of keywords) {
      if (normalizedName.includes(kw)) {
        return getDisplayName(key)
      }
    }
  }

  return 'Outros'
}
