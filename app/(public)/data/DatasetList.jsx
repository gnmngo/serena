'use client'

import { useState } from 'react'
import { Search } from 'lucide-react'
import DatasetDownloadButtons from './DatasetDownloadButtons'
import { formatLastUpdated } from '@/lib/openData'

export default function DatasetList({ datasets = [] }) {
  const [search, setSearch] = useState('')
  const q = search.trim().toLowerCase()
  const filtered = q
    ? datasets.filter((d) => d.title.toLowerCase().includes(q) || d.description.toLowerCase().includes(q))
    : datasets

  return (
    <>
      <div className="relative w-full mb-8">
        <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search datasets..."
          className="w-full pl-10 pr-4 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 text-lg shadow-sm"
        />
      </div>

      <div className="space-y-6">
        {filtered.length === 0 && (
          <div className="card p-8 text-center text-gray-500">No datasets match your search.</div>
        )}
        {filtered.map((data) => (
          <div key={data.key} className="card p-6 md:p-8 hover:border-primary transition-colors group">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2 flex-wrap">
                  <h3 className="font-bold text-xl text-gray-900 group-hover:text-primary transition-colors">{data.title}</h3>
                  <span className="badge badge-info">{data.category}</span>
                </div>
                <p className="text-gray-600 text-sm mb-4">{data.description}</p>
                <div className="text-xs text-gray-500 font-medium flex flex-wrap gap-x-4 gap-y-1">
                  <span>{data.count} {data.count === 1 ? 'record' : 'records'}</span>
                  <span>Last updated: {formatLastUpdated(data.lastUpdated)}</span>
                </div>
                {data.error && (
                  <div className="text-xs text-red-600 mt-2">Could not load this dataset: {data.error}</div>
                )}
              </div>
              <DatasetDownloadButtons rows={data.rows} filename={data.filename} sheetName={data.title} />
            </div>
          </div>
        ))}
      </div>
    </>
  )
}
