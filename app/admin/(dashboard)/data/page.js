'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Database, ExternalLink, Loader2, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'
import { fetchDatasets, formatLastUpdated } from '@/lib/openData'
import DatasetDownloadButtons from '../../../(public)/data/DatasetDownloadButtons'

export default function DataAdminPage() {
  const [datasets, setDatasets] = useState([])
  const [loading, setLoading] = useState(true)

  const loadData = async () => {
    setLoading(true)
    try {
      const supabase = createClient()
      const result = await fetchDatasets(supabase)
      setDatasets(result)
      result.filter((d) => d.error).forEach((d) => toast.error(`${d.title}: ${d.error}`))
    } catch (e) {
      toast.error(e?.message || 'Failed to load datasets')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    async function load() { await loadData() }
    load()
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Open Data</h1>
          <p className="text-sm text-gray-500">Live datasets published on the Open Data Portal, generated from current records.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={loadData} disabled={loading} className="flex items-center gap-2">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </Button>
          <Button asChild className="flex items-center gap-2">
            <Link href="/data" target="_blank"><ExternalLink className="w-4 h-4" /> View public Open Data page</Link>
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center text-gray-500 flex flex-col items-center">
          <Loader2 className="w-8 h-8 animate-spin mb-4" />Loading data...
        </div>
      ) : datasets.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-12 text-center text-gray-500">
          <Database className="w-10 h-10 mx-auto mb-3 text-gray-300" />
          No datasets available.
        </div>
      ) : (
        <div className="space-y-4">
          {datasets.map((d) => (
            <div key={d.key} className="bg-white border border-gray-200 rounded-xl p-6 flex flex-col md:flex-row md:items-start justify-between gap-6">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1 flex-wrap">
                  <h3 className="font-bold text-lg text-gray-900">{d.title}</h3>
                  <span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-full font-medium">{d.category}</span>
                </div>
                <p className="text-sm text-gray-600 mb-3">{d.description}</p>
                <div className="text-xs text-gray-500 font-medium flex flex-wrap gap-x-4 gap-y-1">
                  <span>{d.count} {d.count === 1 ? 'record' : 'records'}</span>
                  <span>Last updated: {formatLastUpdated(d.lastUpdated)}</span>
                </div>
                {d.error && <div className="text-xs text-red-600 mt-2">Could not load: {d.error}</div>}
              </div>
              <DatasetDownloadButtons rows={d.rows} filename={d.filename} sheetName={d.title} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
