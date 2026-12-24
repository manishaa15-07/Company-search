import Papa, { type ParseResult } from 'papaparse'

function finalizeParse<T>(results: ParseResult<T>, reject: (err: Error) => void, resolve: (data: T[]) => void): void {
  if (results.errors.length > 0) {
    const first = results.errors[0]
    const rowLabel = typeof first.row === 'number' ? ` (row ${first.row + 1})` : ''
    reject(new Error(`CSV parse error${rowLabel}: ${first.message}`))
    return
  }
  resolve(results.data)
}

/** Parse a raw CSV string into string-keyed row objects using PapaParse. */
export function parseCsvText<T>(csvText: string): Promise<T[]> {
  return new Promise((resolve, reject) => {
    Papa.parse<T>(csvText, {
      header: true,
      dynamicTyping: false,
      skipEmptyLines: 'greedy',
      transformHeader: (header) => header.trim(),
      complete: (results) => finalizeParse(results, reject, resolve),
      error: (error: Error) => reject(error),
    })
  })
}

/** Fetch and parse a CSV file served from a URL (e.g. /data/companies.csv). */
export function loadCsvDataset<T>(url: string): Promise<T[]> {
  return new Promise((resolve, reject) => {
    Papa.parse<T>(url, {
      download: true,
      header: true,
      dynamicTyping: false,
      skipEmptyLines: 'greedy',
      transformHeader: (header) => header.trim(),
      complete: (results) => finalizeParse(results, reject, resolve),
      error: (error: Error) => reject(error),
    })
  })
}
