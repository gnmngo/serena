import { redirect } from 'next/navigation';
import { ShieldAlert } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { logout } from '../../actions/auth';
import { AdminShell } from '../components/AdminShell';

const ADMIN_ROLES = ['admin', 'super_admin'];

export default async function DashboardLayout({ children }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/admin/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, role')
    .eq('id', user.id)
    .maybeSingle();

  const role = profile?.role || null;

  // Authentication alone is not authorization: only admin roles may use the dashboard.
  if (!ADMIN_ROLES.includes(role)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8 max-w-md text-center space-y-4">
          <ShieldAlert className="w-12 h-12 text-red-500 mx-auto" />
          <h1 className="text-xl font-bold text-gray-900">Access denied</h1>
          <p className="text-sm text-gray-600">
            Your account ({user.email}) does not have administrator access to IRAYA.
            Ask a super administrator to assign you a role.
          </p>
          <form action={logout}>
            <button type="submit" className="px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium">
              Sign out
            </button>
          </form>
        </div>
      </div>
    );
  }

  const currentUser = {
    name: profile?.full_name || user.email.split('@')[0],
    email: user.email,
    role,
    roleLabel: role === 'super_admin' ? 'Super Admin' : 'Administrator',
  };

  return <AdminShell user={currentUser}>{children}</AdminShell>;
}
