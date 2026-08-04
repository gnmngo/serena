'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function getMinutes(showDeleted = false) {
  const supabase = await createClient();
  let query = supabase.from('meeting_minutes').select('*');
  
  if (showDeleted) {
    query = query.not('deleted_at', 'is', null);
  } else {
    query = query.is('deleted_at', null);
  }
  
  const { data, error } = await query.order('meeting_date', { ascending: false });

  if (error) {
    console.error('Error fetching minutes:', error);
    return [];
  }
  return data;
}

export async function getMinuteById(id) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('meeting_minutes')
    .select('*')
    .eq('id', id)
    .single();

  if (error) return { error: error.message };
  return { data };
}

export async function createMinute(payload) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('meeting_minutes')
    .insert([payload])
    .select()
    .single();

  if (error) return { error: error.message };
  
  revalidatePath('/admin/minutes');
  return { data };
}

export async function updateMinute(id, payload) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('meeting_minutes')
    .update(payload)
    .eq('id', id)
    .select()
    .single();

  if (error) return { error: error.message };

  revalidatePath('/admin/minutes');
  return { data };
}
