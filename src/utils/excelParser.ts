import ExcelJS from 'exceljs'

export async function extractProductsFromC26(file: File): Promise<string[]> {
  const buffer = await file.arrayBuffer()
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.load(buffer)

  // Try each sheet to find cell C26 with data validation
  for (const worksheet of workbook.worksheets) {
    const cell = worksheet.getCell('C26')
    const validation = cell.dataValidation

    if (validation && validation.type === 'list' && validation.formulae?.length) {
      const formula = validation.formulae[0]

      // Inline list: "Produto A,Produto B,Produto C"
      if (formula.startsWith('"') && formula.endsWith('"')) {
        const raw = formula.slice(1, -1)
        return raw
          .split(/[,;\n]/)
          .map(normalizeProductName)
          .filter(Boolean)
      }

      // Range reference: Sheet1!$A$1:$A$50 or $A$1:$A$50
      const rangeMatch = formula.match(/(?:'?([^'!]+)'?!)?(\$?[A-Z]+\$?\d+:\$?[A-Z]+\$?\d+)/)
      if (rangeMatch) {
        const sheetName = rangeMatch[1]
        const rangeAddress = rangeMatch[2].replace(/\$/g, '')
        const targetSheet = sheetName
          ? workbook.getWorksheet(sheetName) ?? worksheet
          : worksheet

        const products: string[] = []
        targetSheet.getColumn(rangeAddress.match(/[A-Z]+/)![0])
          .eachCell({ includeEmpty: false }, (rangeCell) => {
            const val = String(rangeCell.value ?? '').trim()
            if (val) products.push(normalizeProductName(val))
          })
        return products.filter(Boolean)
      }
    }

    // Fallback: if the cell itself has a value (selected item), return it as single product
    if (cell.value) {
      return [normalizeProductName(String(cell.value))]
    }
  }

  throw new Error('Nenhuma validação de dados encontrada na célula C26. Verifique o arquivo Excel.')
}

function normalizeProductName(name: string): string {
  return name.trim().replace(/\s+/g, ' ')
}
