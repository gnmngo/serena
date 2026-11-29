'use server'

import { createClient } from '../lib/supabase/server'

const PENDING_FEEDBACK = ['received', 'pending', 'under_review']

// Run a sub-query; on any failure return the fallback so one broken section never breaks the page.
async function safe(fn, fallback) {
  try {
    const res = await fn()
    if (res && res.error) return fallback
    return res
  } catch {
    return fallback
  }
}

async function countRows(supabase, table, applyFilter) {
  return safe(async () => {
    let q = supabase.from(table).select('id', { count: 'exact', head: true }).is('deleted_at', null)
    if (applyFilter) q = applyFilter(q)
    const { count, error } = await q
    if (error) return { error }
    return count || 0
  }, 0)
}

function tally(rows, key) {
  const map = {}
  for (const r of rows) {
    const k = r[key] || 'unknown'
    map[k] = (map[k] || 0) + 1
  }
  return Object.entries(map).map(([name, value]) => ({ name, value }))
}

export async function getAnalytics() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const since = new Date()
  since.setDate(since.getDate() - 13)
  const sinceStr = since.toISOString().slice(0, 10)

  const [
    announcements, projects, events, officers, documents, pendingFeedback,
    financeRows, projectRows, feedbackRows, pageViewRows,
  ] = await Promise.all([
    countRows(supabase, 'announcements'),
    countRows(supabase, 'projects'),
    countRows(supabase, 'events'),
    countRows(supabase, 'officers'),
    countRows(supabase, 'documents'),
    countRows(supabase, 'feedback', (q) => q.in('status', PENDING_FEEDBACK)),
    safe(async () => {
      const { data, error } = await supabase
        .from('finances').select('type, amount, transaction_date').is('deleted_at', null)
      return error ? { error } : data || []
    }, []),
    safe(async () => {
      const { data, error } = await supabase.from('projects').select('status').is('deleted_at', null)
      return error ? { error } : data || []
    }, []),
    safe(async () => {
      const { data, error } = await supabase.from('feedback').select('status').is('deleted_at', null)
      return error ? { error } : data || []
    }, []),
    safe(async () => {
      const { data, error } = await supabase
        .from('page_views').select('view_date, visitor_count').gte('view_date', sinceStr)
      return error ? { error } : data || []
    }, null),
  ])

  // Finance totals + monthly trend
  let income = 0
  let expense = 0
  const months = {}
  for (const r of financeRows) {
    const amt = Number(r.amount) || 0
    const isIncome = r.type === 'income'
    if (isIncome) income += amt
    else if (r.type === 'expense') expense += amt
    else continue
    const m = r.transaction_date ? String(r.transaction_date).slice(0, 7) : null
    if (!m) continue
    months[m] = months[m] || { month: m, income: 0, expense: 0 }
    months[m][isIncome ? 'income' : 'expense'] += amt
  }
  const monthly = Object.values(months).sort((a, b) => a.month.localeCompare(b.month)).slice(-12)

  // Page views per day for the last 14 days (null = table unavailable)
  let pageViews = null
  if (pageViewRows) {
    const perDay = {}
    for (let i = 0; i < 14; i++) {
      const d = new Date(since)
      d.setDate(since.getDate() + i)
      perDay[d.toISOString().slice(0, 10)] = 0
    }
    for (const r of pageViewRows) {
      const d = r.view_date ? String(r.view_date).slice(0, 10) : null
      if (d && d in perDay) perDay[d] += Number(r.visitor_count) || 1
    }
    pageViews = Object.entries(perDay).map(([date, views]) => ({ date, views }))
  }

  return {
    counts: { announcements, projects, events, officers, documents, pendingFeedback },
    finance: { income, expense, monthly },
    projectsByStatus: tally(projectRows, 'status'),
    feedbackByStatus: tally(feedbackRows, 'status'),
    pageViews,
  }
}
