import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { Loader2, Lock, Mail } from 'lucide-react';
import { useAuth } from '@/app/auth/AuthContext';

export function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation() as { state?: { from?: { pathname?: string } } };
  const [email, setEmail] = useState('admin@mestric.local');
  const [password, setPassword] = useState('Admin@123');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const targetPath = location.state?.from?.pathname ?? '/';

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await login(email, password);
      navigate(targetPath, { replace: true });
    } catch {
      setError('بيانات الدخول غير صحيحة أو الحساب غير مفعل.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4" dir="rtl">
      <div className="w-full max-w-md bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">تسجيل الدخول</h1>
          <p className="text-sm text-gray-500 mt-1">لوحة تحكم منصة Mestric</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="text-sm font-medium text-gray-700">البريد الإلكتروني</span>
            <div className="mt-1 relative">
              <Mail className="h-4 w-4 absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-md border border-gray-300 py-2 pr-10 pl-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                dir="ltr"
                required
              />
            </div>
          </label>

          <label className="block">
            <span className="text-sm font-medium text-gray-700">كلمة المرور</span>
            <div className="mt-1 relative">
              <Lock className="h-4 w-4 absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-md border border-gray-300 py-2 pr-10 pl-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                dir="ltr"
                required
              />
            </div>
          </label>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-md px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-indigo-600 text-white py-2.5 text-sm font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {submitting ? (
              <span className="inline-flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                جارٍ تسجيل الدخول...
              </span>
            ) : (
              'دخول'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
