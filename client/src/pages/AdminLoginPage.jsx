import { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { ShieldCheck, Lock, User, AlertCircle, ArrowLeft } from 'lucide-react';
import SeoHead from '../components/SeoHead';
import { adminLogin, getStoredAdminToken } from '../services/bookingApi';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const sessionExpired = searchParams.get('expired') === 'true';

  useEffect(() => {
    if (getStoredAdminToken() && !sessionExpired) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [navigate, sessionExpired]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!username.trim() || !password) {
      setError('Please enter both username and password.');
      return;
    }

    setSubmitting(true);
    try {
      await adminLogin(username.trim(), password);
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err?.message || 'Invalid username or password.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <SeoHead
        title="Admin Login"
        description="Staff & Admin Portal login for J.M. Health Care Midnapore."
        path="/admin/login"
      />

      <section className="bg-canvas py-14 sm:py-20 min-h-[70vh] flex items-center">
        <div className="mx-auto w-full max-w-md px-4">
          <div className="rounded-lg border border-line bg-white p-6 sm:p-8 space-y-6">
            <div className="text-center space-y-2">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-md bg-navy-900 text-white mx-auto">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              </div>
              <h1 className="font-display text-2xl font-semibold text-ink">
                Staff &amp; Admin Login
              </h1>
              <p className="text-xs sm:text-sm text-ink-muted">
                Sign in to manage Home Collection bookings, LIS sync, and patient
                enquiries.
              </p>
            </div>

            {sessionExpired && !error && (
              <div
                role="alert"
                className="rounded-md bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-900"
              >
                Your session expired. Please sign in again.
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-md bg-crimson-50 border border-crimson-100 px-3.5 py-2.5 flex items-start gap-2 text-xs sm:text-sm text-crimson-800"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-username"
                  className="block text-sm font-medium text-ink mb-1.5"
                >
                  Username
                </label>
                <div className="relative">
                  <User
                    className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="admin-username"
                    type="text"
                    autoComplete="username"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full rounded-md border border-line-strong pl-9 pr-3 py-2.5 text-sm text-ink focus:border-navy-900"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-sm font-medium text-ink mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock
                    className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="admin-password"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter admin password"
                    className="w-full rounded-md border border-line-strong pl-9 pr-3 py-2.5 text-sm text-ink focus:border-navy-900"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full px-4 py-3 rounded-md bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800 disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Signing In...' : 'Sign In to Admin Dashboard'}
              </button>
            </form>

            <div className="pt-4 border-t border-line text-center">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-900 hover:underline"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Back to Public Website</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
