'use server'

import { createClient } from '../lib/supabase/server'

const fmtDate = (v) => (v ? String(v).slice(0, 10) : '')
const yesNo = (v) => (v ? 'Yes' : 'No')

// Each report: table, select, date column used for the range filter, columns and a row mapper.
const REPORTS = {
  finances: {
    table: 'finances',
    select: '*',
    dateColumn: 'transaction_date',
    order: 'transaction_date',
    columns: [
      { key: 'transaction_date', label: 'Date' },
      { key: 'title', label: 'Title' },
      { key: 'type', label: 'Type' },
      { key: 'category', label: 'Category' },
      { key: 'amount', label: 'Amount' },
      { key: 'description', label: 'Description' },
    ],
    map: (r) => ({
      transaction_date: fmtDate(r.transaction_date),
      title: r.title ?? '',
      type: r.type ?? '',
      category: r.category ?? '',
      amount: Number(r.amount) || 0,
      description: r.description ?? '',
    }),
  },
  projects: {
    table: 'projects',
    select: 'id, title, status, budget, completion_percentage, is_published, start_date, end_date, created_at',
    dateColumn: 'created_at',
    order: 'created_at',
    columns: [
      { key: 'title', label: 'Title' },
      { key: 'status', label: 'Status' },
      { key: 'budget', label: 'Budget' },
      { key: 'completion_percentage', label: 'Completion (%)' },
      { key: 'start_date', label: 'Start Date' },
      { key: 'end_date', label: 'End Date' },
      { key: 'is_published', label: 'Published' },
      { key: 'created_at', label: 'Created' },
    ],
    map: (r) => ({
      title: r.title ?? '',
      status: r.status ?? '',
      budget: Number(r.budget) || 0,
      completion_percentage: r.completion_percentage ?? 0,
      start_date: fmtDate(r.start_date),
      end_date: fmtDate(r.end_date),
      is_published: yesNo(r.is_published),
      created_at: fmtDate(r.created_at),
    }),
  },
  announcements: {
    table: 'announcements',
    select: 'id, title, category, is_published, is_pinned, published_at, created_at, author:officers(name)',
    dateColumn: 'created_at',
    order: 'created_at',
    columns: [
      { key: 'title', label: 'Title' },
      { key: 'category', label: 'Category' },
      { key: 'author', label: 'Author' },
      { key: 'is_published', label: 'Published' },
      { key: 'is_pinned', label: 'Pinned' },
      { key: 'created_at', label: 'Created' },
    ],
    map: (r) => ({
      title: r.title ?? '',
      category: r.category ?? '',
      author: r.author?.name ?? '',
      is_published: yesNo(r.is_published),
      is_pinned: yesNo(r.is_pinned),
      created_at: fmtDate(r.created_at),
    }),
  },
  minutes: {
    table: 'meeting_minutes',
    select: 'id, title, meeting_date, location, agenda, is_published',
    dateColumn: 'meeting_date',
    order: 'meeting_date',
    columns: [
      { key: 'meeting_date', label: 'Meeting Date' },
      { key: 'title', label: 'Title' },
      { key: 'location', label: 'Location' },
      { key: 'agenda', label: 'Agenda' },
      { key: 'is_published', label: 'Published' },
    ],
    map: (r) => ({
      meeting_date: fmtDate(r.meeting_date),
      title: r.title ?? '',
      location: r.location ?? '',
      agenda: r.agenda ?? '',
      is_published: yesNo(r.is_published),
    }),
  },
  officers: {
    table: 'officers',
    select: 'id, name, position, contact_email, committee_id, created_at, committees(name)',
    dateColumn: 'created_at',
    order: 'created_at',
    ascending: true,
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'position', label: 'Position' },
      { key: 'committee', label: 'Committee' },
      { key: 'contact_email', label: 'Email' },
      { key: 'created_at', label: 'Added' },
    ],
    map: (r) => ({
      name: r.name ?? '',
      position: r.position ?? '',
      committee: r.committees?.name ?? '',
      contact_email: r.contact_email ?? '',
      created_at: fmtDate(r.created_at),
    }),
  },
  feedback: {
    table: 'feedback',
    select: '*',
    dateColumn: 'created_at',
    order: 'created_at',
    columns: [
      { key: 'date', label: 'Date' },
      { key: 'submitter_name', label: 'Submitter' },
      { key: 'category', label: 'Category' },
      { key: 'subject', label: 'Subject' },
      { key: 'message', label: 'Message' },
      { key: 'status', label: 'Status' },
    ],
    map: (r) => ({
      date: fmtDate(r.created_at ?? r.submitted_at),
      submitter_name: r.submitter_name ?? '',
      category: r.category ?? '',
      subject: r.subject ?? '',
      message: r.message ?? '',
      status: r.status ?? '',
    }),
  },
}

export async function getReportData(type, { from, to } = {}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const report = REPORTS[type]
  if (!report) return { error: 'Unknown report type' }

  let query = supabase
    .from(report.table)
    .select(report.select)
    .is('deleted_at', null)
    .order(report.order, { ascending: report.ascending ?? false })

  if (from) query = query.gte(report.dateColumn, `${from}T00:00:00`)
  if (to) query = query.lte(report.dateColumn, `${to}T23:59:59.999`)

  const { data, error } = await query
  if (error) return { error: error.message }

  return { data: (data || []).map(report.map), columns: report.columns }
}
