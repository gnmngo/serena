// Shared helper that builds the Open Data datasets from live Supabase data.
// Works with both the server client and the browser client.

function maxTimestamp(rows) {
  let max = null
  for (const r of rows) {
    for (const v of [r.updated_at, r.created_at]) {
      if (!v) continue
      const t = new Date(v).getTime()
      if (!Number.isNaN(t) && (max === null || t > max)) max = t
    }
  }
  return max === null ? null : new Date(max).toISOString()
}

function pick(row, keys) {
  const out = {}
  for (const k of keys) out[k] = row[k] ?? null
  return out
}

const DEFINITIONS = [
  {
    key: 'finances',
    title: 'Financial Transactions',
    description: 'All recorded income and expense transactions of the Student Council, with amounts, categories and dates.',
    category: 'Financial Data',
    filename: 'financial-transactions',
    run: async (supabase) => {
      const { data, error } = await supabase
        .from('finances')
        .select('*')
        .is('deleted_at', null)
        .order('transaction_date', { ascending: false })
      if (error) throw new Error(error.message)
      const rows = (data || []).map((r) =>
        pick(r, ['id', 'title', 'type', 'amount', 'description', 'transaction_date', 'category'])
      )
      // fall back to transaction_date if the table has no updated_at/created_at
      const lastUpdated =
        maxTimestamp(data || []) || maxTimestamp((data || []).map((r) => ({ created_at: r.transaction_date })))
      return { rows, lastUpdated }
    },
  },
  {
    key: 'projects',
    title: 'Projects',
    description: 'Published projects of the Student Council with status, budget and completion percentage.',
    category: 'Projects',
    filename: 'projects',
    run: async (supabase) => {
      const { data, error } = await supabase
        .from('projects')
        .select('id, title, description, status, budget, completion_percentage, start_date, end_date, created_at, updated_at')
        .eq('is_published', true)
        .is('deleted_at', null)
        .order('created_at', { ascending: false })
      if (error) throw new Error(error.message)
      return { rows: data || [], lastUpdated: maxTimestamp(data || []) }
    },
  },
  {
    key: 'minutes',
    title: 'Meeting Minutes',
    description: 'Published meeting minutes including meeting date, location, agenda and minutes content.',
    category: 'Meeting Records',
    filename: 'meeting-minutes',
    run: async (supabase) => {
      const { data, error } = await supabase
        .from('meeting_minutes')
        .select('id, title, meeting_date, location, agenda, minutes_content, created_at, updated_at')
        .eq('is_published', true)
        .is('deleted_at', null)
        .order('meeting_date', { ascending: false })
      if (error) throw new Error(error.message)
      return { rows: data || [], lastUpdated: maxTimestamp(data || []) }
    },
  },
  {
    key: 'officers',
    title: 'Officers & Committees',
    description: 'Student Council officers with their positions and committee assignments.',
    category: 'Council Directory',
    filename: 'officers-committees',
    run: async (supabase) => {
      const { data, error } = await supabase
        .from('officers')
        .select('id, name, position, biography, created_at, updated_at, committees(name)')
        .is('deleted_at', null)
        .order('created_at', { ascending: true })
      if (error) throw new Error(error.message)
      const rows = (data || []).map((o) => ({
        id: o.id,
        name: o.name,
        position: o.position,
        committee: o.committees?.name ?? null,
        biography: o.biography ?? null,
        created_at: o.created_at,
        updated_at: o.updated_at,
      }))
      return { rows, lastUpdated: maxTimestamp(rows) }
    },
  },
  {
    key: 'resolutions',
    title: 'Resolutions',
    description: 'Published official resolutions enacted by the Student Council, with version and file link.',
    category: 'Legislation',
    filename: 'resolutions',
    run: async (supabase) => {
      const { data, error } = await supabase
        .from('documents')
        .select('id, title, description, version, created_at, updated_at, file:media(file_name, file_url), document_categories!inner(name)')
        .eq('document_categories.name', 'Resolutions')
        .eq('is_published', true)
        .is('deleted_at', null)
        .order('created_at', { ascending: false })
      if (error) throw new Error(error.message)
      const rows = (data || []).map((d) => ({
        id: d.id,
        title: d.title,
        description: d.description ?? null,
        version: d.version ?? null,
        file_name: d.file?.file_name ?? null,
        file_url: d.file?.file_url ?? null,
        created_at: d.created_at,
        updated_at: d.updated_at,
      }))
      return { rows, lastUpdated: maxTimestamp(rows) }
    },
  },
]

/**
 * Fetches all datasets. Never throws: a failing dataset gets `error` set and 0 rows.
 */
export async function fetchDatasets(supabase) {
  return Promise.all(
    DEFINITIONS.map(async (def) => {
      const base = {
        key: def.key,
        title: def.title,
        description: def.description,
        category: def.category,
        filename: def.filename,
      }
      try {
        const { rows, lastUpdated } = await def.run(supabase)
        return { ...base, rows, count: rows.length, lastUpdated, error: null }
      } catch (e) {
        return { ...base, rows: [], count: 0, lastUpdated: null, error: e?.message || 'Failed to load' }
      }
    })
  )
}

export function formatLastUpdated(iso) {
  if (!iso) return 'No records yet'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return 'No records yet'
  return d.toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Manila' })
}
