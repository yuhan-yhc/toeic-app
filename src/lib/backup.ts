import { db, TABLES } from './db'

const FORMAT = 'toeic900-backup'

export async function exportBackup(): Promise<Blob> {
  const tables: Record<string, unknown[]> = {}
  for (const t of TABLES) tables[t] = await db.table(t).toArray()
  const data = { format: FORMAT, version: 1, exportedAt: new Date().toISOString(), tables }
  return new Blob([JSON.stringify(data)], { type: 'application/json' })
}

/** On iPhone the share sheet is the reliable way to save a file (e.g. to iCloud Drive). */
export async function shareOrDownload(blob: Blob, filename: string) {
  const file = new File([blob], filename, { type: blob.type })
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean }
  if (nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file], title: filename })
      return
    } catch (e) {
      if ((e as Error).name === 'AbortError') return
    }
  }
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}

export async function importBackup(text: string): Promise<number> {
  const data = JSON.parse(text)
  if (data?.format !== FORMAT || typeof data.tables !== 'object') throw new Error('不是這個 App 的備份檔')
  let n = 0
  await db.transaction('rw', TABLES.map((t) => db.table(t)), async () => {
    for (const t of TABLES) {
      const rows = data.tables[t]
      await db.table(t).clear()
      if (Array.isArray(rows) && rows.length) {
        await db.table(t).bulkAdd(rows)
        n += rows.length
      }
    }
  })
  return n
}

export async function wipeAll() {
  await db.transaction('rw', TABLES.map((t) => db.table(t)), async () => {
    for (const t of TABLES) await db.table(t).clear()
  })
}
