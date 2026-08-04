import { createClient } from '@/utils/supabase/server'
import { MediaLibraryClient } from './MediaLibraryClient'

export const metadata = {
  title: 'Media Library | Admin | SERENA',
  description: 'Manage all assets, documents, and images uploaded to the portal.',
}

export default async function MediaLibraryPage() {
  const supabase = await createClient()

  // Fetch media from DB
  const { data: media } = await supabase
    .from('media')
    .select('*')
    .is('deleted_at', null)
    .order('created_at', { ascending: false })

  // Get unique folders for UI if needed
  const { data: foldersData } = await supabase
    .from('media_folders')
    .select('*')
    .is('deleted_at', null)
    .order('name')

  return (
    <MediaLibraryClient 
      initialMedia={media || []} 
      folders={foldersData || []} 
    />
  )
}
