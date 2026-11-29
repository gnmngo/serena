'use client'

import { FileJson, FileText, Table as TableIcon } from 'lucide-react'
import { toast } from 'sonner'
import * as XLSX from 'xlsx'
import { Button } from '@/components/ui/button'

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

function escapeCsv(value) {
  if (value === null || value === undefined) return ''
  const s = typeof value === 'object' ? JSON.stringify(value) : String(value)
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

function toCsv(rows) {
  const headers = Array.from(rows.reduce((set, r) => {
    Object.keys(r).forEach((k) => set.add(k))
    return set
  }, new Set()))
  const lines = [headers.map(escapeCsv).join(',')]
  for (const r of rows) lines.push(headers.map((h) => escapeCsv(r[h])).join(','))
  return lines.join('\r\n')
}

export default function DatasetDownloadButtons({ rows = [], filename = 'dataset', sheetName = 'Data' }) {
  const disabled = !rows || rows.length === 0
  const stamp = new Date().toISOString().slice(0, 10)

  const run = (fn, label) => () => {
    try {
      fn()
    } catch (e) {
      toast.error(`Failed to build ${label} file: ${e?.message || 'unknown error'}`)
    }
  }

  const downloadCsv = run(() => {
    // BOM so Excel reads UTF-8 correctly
    triggerDownload(new Blob(['\uFEFF' + toCsv(rows)], { type: 'text/csv;charset=utf-8;' }), `${filename}-${stamp}.csv`)
  }, 'CSV')

  const downloadJson = run(() => {
    triggerDownload(
      new Blob([JSON.stringify(rows, null, 2)], { type: 'application/json' }),
      `${filename}-${stamp}.json`
    )
  }, 'JSON')

  const downloadExcel = run(() => {
    const flat = rows.map((r) => {
      const o = {}
      for (const [k, v] of Object.entries(r)) o[k] = v !== null && typeof v === 'object' ? JSON.stringify(v) : v
      return o
    })
    const ws = XLSX.utils.json_to_sheet(flat)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, sheetName.slice(0, 31))
    const out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
    triggerDownload(
      new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }),
      `${filename}-${stamp}.xlsx`
    )
  }, 'Excel')

  const cls = 'w-full justify-start text-gray-600 hover:text-primary hover:border-primary'

  return (
    <div className="flex flex-wrap gap-2 md:flex-col md:w-32 shrink-0">
      <div className="text-xs font-bold text-gray-400 uppercase tracking-wider md:mb-1 w-full">Downloads</div>
      <Button size="sm" variant="outline" className={cls} disabled={disabled} onClick={downloadCsv}>
        <FileText className="w-4 h-4 mr-2" /> CSV
      </Button>
      <Button size="sm" variant="outline" className={cls} disabled={disabled} onClick={downloadExcel}>
        <TableIcon className="w-4 h-4 mr-2" /> Excel
      </Button>
      <Button size="sm" variant="outline" className={cls} disabled={disabled} onClick={downloadJson}>
        <FileJson className="w-4 h-4 mr-2" /> JSON
      </Button>
    </div>
  )
}
