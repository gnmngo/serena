// Shared reader for the `audit_logs` table (written by database triggers).
// The timestamp column is `timestamp` in the base schema and `created_at` in some migrations,
// so we try one and fall back to the other instead of silently showing nothing.

async function attempt(supabase, orderCol, { from, to, action, table }) {
  let q = supabase
    .from('audit_logs')
    .select('*', { count: 'exact' })
    .order(orderCol, { ascending: false })
    .range(from, to);
  if (action) q = q.eq('action', action);
  if (table) q = q.eq('table_name', table);
  return q;
}

export async function fetchAuditLogs(supabase, { limit = 20, page = 1, action = '', table = '' } = {}) {
  const from = (page - 1) * limit;
  const to = from + limit - 1;
  let res = await attempt(supabase, 'timestamp', { from, to, action, table });
  if (res.error) res = await attempt(supabase, 'created_at', { from, to, action, table });
  if (res.error) return { rows: [], count: 0, error: res.error.message };

  const rows = res.data || [];
  const ids = [...new Set(rows.map((r) => r.admin_id).filter(Boolean))];
  let names = {};
  if (ids.length) {
    const { data: profiles } = await supabase.from('profiles').select('id, full_name').in('id', ids);
    names = Object.fromEntries((profiles || []).map((p) => [p.id, p.full_name]));
  }

  return {
    count: res.count ?? rows.length,
    error: null,
    rows: rows.map((r) => ({
      ...r,
      when: r.timestamp || r.created_at || null,
      who: names[r.admin_id] || (r.admin_id ? `User ${String(r.admin_id).slice(0, 8)}` : 'System'),
    })),
  };
}
