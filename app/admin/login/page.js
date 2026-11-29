import LoginForm from './LoginForm'

export const metadata = {
  title: 'Administrator Login | IRAYA',
}

export default async function AdminLoginPage({ searchParams }) {
  const params = await searchParams
  const initialError =
    params?.error === 'link_expired'
      ? 'That link has expired or was already used. Request a new password reset link.'
      : ''
  return <LoginForm initialError={initialError} />
}
