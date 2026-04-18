import ExcelJS from 'exceljs'
import { removeAccents } from './normalizer'

export async function extractProductFromModelo(file: File): Promise<string> {
  const buffer = await file.arrayBuffer()
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.load(buffer)

  // Try "MODELO" sheet first, then all sheets as fallback
  const modeloSheet = workbook.getWorksheet('MODELO')
  const sheetsToTry = modeloSheet
    ? [modeloSheet, ...workbook.worksheets.filter((ws) => ws.id !== modeloSheet.id)]
    : workbook.worksheets

  for (const worksheet of sheetsToTry) {
    for (let row = 26; row <= 35; row++) {
      const cell = worksheet.getCell(`C${row}`)
      // cell.text handles formula results; fall back to String(value)
      const raw = (cell.text || (cell.value != null ? String(cell.value) : '')).trim()
      if (raw && raw !== 'null' && raw !== 'undefined') {
        return normalizeProductName(raw)
      }
    }
  }

  throw new Error(
    'Nenhum produto encontrado nas células C26-C35 da planilha MODELO.'
  )
}

function normalizeProductName(name: string): string {
  // Preserve original casing; strip accents and collapse spaces
  return removeAccents(name.trim().replace(/\s+/g, ' '))
}
