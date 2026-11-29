'use server';

import { createClient } from '../lib/supabase/server';
import { revalidatePath } from 'next/cache';

// Only these tables may be touched through the generic CRUD helpers.
const ALLOWED_TABLES = new Set([
  'announcements', 'projects', 'events', 'committees', 'officers',
  'finances', 'documents', 'meeting_minutes', 'resolutions', 'feedback',
  'media', 'downloads',
]);

// Only these columns may be changed through bulkUpdateField.
const ALLOWED_FIELDS = new Set(['is_published', 'status', 'is_public', 'is_featured']);

async function guard(table) {
  if (!ALLOWED_TABLES.has(table)) return { error: `Table "${table}" is not allowed.` };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Unauthorized' };
  return { supabase };
}

function done(path) {
  if (path) revalidatePath(path);
  return { success: true };
}

// Soft delete a single record
export async function softDeleteRecord(table, id, pathToRevalidate) {
  const g = await guard(table);
  if (g.error) return g;
  const { error } = await g.supabase.from(table).update({ deleted_at: new Date().toISOString() }).eq('id', id);
  return error ? { error: error.message } : done(pathToRevalidate);
}

// Restore a soft-deleted record
export async function restoreRecord(table, id, pathToRevalidate) {
  const g = await guard(table);
  if (g.error) return g;
  const { error } = await g.supabase.from(table).update({ deleted_at: null }).eq('id', id);
  return error ? { error: error.message } : done(pathToRevalidate);
}

// Permanently delete a record
export async function permanentDeleteRecord(table, id, pathToRevalidate) {
  const g = await guard(table);
  if (g.error) return g;
  const { error } = await g.supabase.from(table).delete().eq('id', id);
  return error ? { error: error.message } : done(pathToRevalidate);
}

// Bulk Soft Delete
export async function bulkSoftDelete(table, ids, pathToRevalidate) {
  const g = await guard(table);
  if (g.error) return g;
  const { error } = await g.supabase.from(table).update({ deleted_at: new Date().toISOString() }).in('id', ids);
  return error ? { error: error.message } : done(pathToRevalidate);
}

// Bulk Restore
export async function bulkRestore(table, ids, pathToRevalidate) {
  const g = await guard(table);
  if (g.error) return g;
  const { error } = await g.supabase.from(table).update({ deleted_at: null }).in('id', ids);
  return error ? { error: error.message } : done(pathToRevalidate);
}

// Bulk Permanent Delete
export async function bulkPermanentDelete(table, ids, pathToRevalidate) {
  const g = await guard(table);
  if (g.error) return g;
  const { error } = await g.supabase.from(table).delete().in('id', ids);
  return error ? { error: error.message } : done(pathToRevalidate);
}

// Bulk Update Field (e.g. Publish/Unpublish)
export async function bulkUpdateField(table, ids, field, value, pathToRevalidate) {
  const g = await guard(table);
  if (g.error) return g;
  if (!ALLOWED_FIELDS.has(field)) return { error: `Field "${field}" cannot be bulk-updated.` };
  const { error } = await g.supabase.from(table).update({ [field]: value }).in('id', ids);
  return error ? { error: error.message } : done(pathToRevalidate);
}
