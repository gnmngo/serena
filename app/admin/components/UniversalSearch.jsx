'use client'

import { useState, useEffect } from 'react'
import { Search, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { createClient } from '../../lib/supabase/client'

export function UniversalSearch() {
  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)

  // Listen for Cmd+K
  useEffect(() => {
    const down = (e) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setIsOpen((open) => !open)
      }
    }
    document.addEventListener('keydown', down)
    return () => document.removeEventListener('keydown', down)
  }, [])

  useEffect(() => {
    if (!query) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setResults([])
      return
    }

    const fetchResults = async () => {
      setLoading(true)
      const supabase = createClient()
      const { data, error } = await supabase
        .from('universal_search')
        .select('*')
        .ilike('search_term', `%${query}%`)
        .limit(10)

      if (!error && data) {
        setResults(data)
      }
      setLoading(false)
    }

    const timer = setTimeout(fetchResults, 300)
    return () => clearTimeout(timer)
  }, [query])

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-500 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors border border-gray-200"
      >
        <Search className="w-4 h-4" />
        <span>Search...</span>
        <kbd className="hidden sm:inline-block ml-2 px-1.5 py-0.5 bg-white border border-gray-300 rounded text-[10px] font-mono font-medium text-gray-500">
          ⌘K
        </kbd>
      </button>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] bg-gray-900/50 backdrop-blur-sm p-4">
      <div className="w-full max-w-xl bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-200">
        <div className="flex items-center px-4 border-b border-gray-200">
          <Search className="w-5 h-5 text-gray-400" />
          <input
            autoFocus
            type="text"
            className="w-full py-4 px-3 bg-transparent border-none focus:outline-none focus:ring-0 text-gray-900 placeholder:text-gray-400"
            placeholder="Search anything (Announcements, Projects, Documents)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {loading && <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />}
          <button 
            onClick={() => setIsOpen(false)}
            className="ml-2 p-1 text-xs font-medium text-gray-500 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 rounded px-2"
          >
            ESC
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto">
          {query && results.length === 0 && !loading && (
            <div className="p-12 text-center text-gray-500 text-sm">
              No results found for &quot;{query}&quot;
            </div>
          )}
          {results.length > 0 && (
            <div className="p-2 space-y-1">
              <div className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 mt-2">Results</div>
              {results.map((item) => (
                <Link
                  key={`${item.module}-${item.id}`}
                  href={`/admin/${item.module}/${item.id}`}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-gray-100 text-sm group"
                >
                  <span className="font-medium text-gray-900 group-hover:text-primary transition-colors">{item.search_term}</span>
                  <span className="text-xs text-gray-500 bg-gray-100 group-hover:bg-white px-2 py-1 rounded capitalize border border-gray-200">
                    {item.module}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
