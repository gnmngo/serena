'use server';

import { createClient } from '../lib/supabase/server';
import { revalidatePath } from 'next/cache';

// Soft delete a single record
export async function softDeleteRecord(table, id, pathToRevalidate) {
  const supabase = await createClient();
  const { error } = await supabase
    .from(table)
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id);

  if (error) return { error: error.message };
  
  if (pathToRevalidate) revalidatePath(pathToRevalidate);
  return { success: true };
}

// Restore a soft-deleted record
export async function restoreRecord(table, id, pathToRevalidate) {
  const supabase = await createClient();
  const { error } = await supabase
    .from(table)
    .update({ deleted_at: null })
    .eq('id', id);

  if (error) return { error: error.message };

  if (pathToRevalidate) revalidatePath(pathToRevalidate);
  return { success: true };
}

// Permanently delete a record
export async function permanentDeleteRecord(table, id, pathToRevalidate) {
  const supabase = await createClient();
  const { error } = await supabase
    .from(table)
    .delete()
    .eq('id', id);

  if (error) return { error: error.message };

  if (pathToRevalidate) revalidatePath(pathToRevalidate);
  return { success: true };
}

// Bulk Soft Delete
export async function bulkSoftDelete(table, ids, pathToRevalidate) {
  const supabase = await createClient();
  const { error } = await supabase
    .from(table)
    .update({ deleted_at: new Date().toISOString() })
    .in('id', ids);

  if (error) return { error: error.message };

  if (pathToRevalidate) revalidatePath(pathToRevalidate);
  return { success: true };
}

// Bulk Restore
export async function bulkRestore(table, ids, pathToRevalidate) {
  const supabase = await createClient();
  const { error } = await supabase
    .from(table)
    .update({ deleted_at: null })
    .in('id', ids);

  if (error) return { error: error.message };

  if (pathToRevalidate) revalidatePath(pathToRevalidate);
  return { success: true };
}

// Bulk Permanent Delete
export async function bulkPermanentDelete(table, ids, pathToRevalidate) {
  const supabase = await createClient();
  const { error } = await supabase
    .from(table)
    .delete()
    .in('id', ids);

  if (error) return { error: error.message };

  if (pathToRevalidate) revalidatePath(pathToRevalidate);
  return { success: true };
}

// Bulk Update Field (e.g. Publish/Unpublish)
export async function bulkUpdateField(table, ids, field, value, pathToRevalidate) {
  const supabase = await createClient();
  const { error } = await supabase
    .from(table)
    .update({ [field]: value })
    .in('id', ids);

  if (error) return { error: error.message };

  if (pathToRevalidate) revalidatePath(pathToRevalidate);
  return { success: true };
}
