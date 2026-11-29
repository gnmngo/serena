'use server'

import { createClient } from '../lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function getSetting(key) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('site_settings')
    .select('setting_value')
    .eq('setting_key', key)
    .single()
    
  if (error && error.code !== 'PGRST116') {
    // PGRST116 means no rows found
    throw new Error(error.message)
  }
  
  return data ? data.setting_value : null
}

export async function saveSetting(key, value) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle()
  if (!['admin', 'super_admin'].includes(profile?.role)) return { error: 'Only administrators can change settings.' }

  const { error } = await supabase
    .from('site_settings')
    .upsert({ 
      setting_key: key, 
      setting_value: value, 
      updated_at: new Date().toISOString() 
    }, {
      onConflict: 'setting_key'
    })

  if (error) return { error: error.message }
  if (key === 'contact_info') revalidatePath('/contact')
  return { success: true }
}

export async function saveHomepageConfig(heroConfig, sections) {
  const heroRes = await saveSetting('homepage_hero', heroConfig)
  if (heroRes.error) return heroRes

  const sectionsRes = await saveSetting('homepage_sections', sections)
  if (sectionsRes.error) return sectionsRes

  revalidatePath('/')
  return { success: true }
}

export async function saveEmailSettings(settings) {
  for (const [key, value] of Object.entries(settings)) {
    const res = await saveSetting(key, value)
    if (res.error) return res
  }
  return { success: true }
}
