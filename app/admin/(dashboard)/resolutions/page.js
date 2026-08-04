import { getResolutions } from '../../../actions/resolutions'
import { ResolutionsClient } from './ResolutionsClient'

export const dynamic = 'force-dynamic'

export default async function ResolutionsAdminPage() {
  const data = await getResolutions()

  return (
    <ResolutionsClient initialData={data || []} />
  )
}
