import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  RefreshCw,
  LogOut,
  Search,
  Phone,
  FileText,
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  MessageSquare,
} from 'lucide-react';
import SeoHead from '../components/SeoHead';
import {
  getAdminSession,
  getAdminStats,
  getAdminBookings,
  updateAdminBookingStatus,
  retryBookingLisSync,
  syncTestsFromLisAdmin,
  getAdminEnquiries,
  updateAdminEnquiryStatus,
  clearAdminSession,
  formatPrice,
} from '../services/bookingApi';

const BOOKING_STATUS_OPTIONS = ['Pending', 'Confirmed', 'Collected', 'Cancelled'];
const ENQUIRY_STATUS_OPTIONS = ['New', 'Contacted', 'Closed'];

function getStatusBadgeClass(status) {
  switch (status) {
    case 'Collected':
    case 'synced':
    case 'Closed':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'Confirmed':
    case 'Contacted':
      return 'bg-navy-50 text-navy-900 border-navy-100';
    case 'Cancelled':
    case 'failed':
      return 'bg-crimson-50 text-crimson-800 border-crimson-100';
    default:
      return 'bg-amber-50 text-amber-800 border-amber-200';
  }
}

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('bookings'); // 'bookings' | 'enquiries'
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [syncStatus, setSyncStatus] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [enquiries, setEnquiries] = useState([]);

  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [syncingTests, setSyncingTests] = useState(false);
  const [actionMessage, setActionMessage] = useState('');
  const [actionError, setActionError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setActionError('');
    try {
      await getAdminSession();
      const [statsData, bookingsData, enquiriesData] = await Promise.all([
        getAdminStats(),
        getAdminBookings({ status: statusFilter, search: searchQuery, limit: 150 }),
        getAdminEnquiries(),
      ]);
      setStats(statsData?.stats || null);
      setSyncStatus(statsData?.syncStatus || null);
      setBookings(bookingsData);
      setEnquiries(enquiriesData);
    } catch (err) {
      if (err.status === 401) {
        navigate('/admin/login?expired=true', { replace: true });
        return;
      }
      setActionError(err?.message || 'Failed to load admin data.');
    } finally {
      setLoading(false);
    }
  }, [navigate, statusFilter, searchQuery]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  async function handleSyncNow() {
    setSyncingTests(true);
    setActionMessage('');
    setActionError('');
    try {
      const res = await syncTestsFromLisAdmin();
      const count = res?.summary?.syncedCount ?? 0;
      setActionMessage(`Synced ${count} live tests & packages from Main LIS Server.`);
      await loadDashboard();
    } catch (err) {
      setActionError(err?.message || 'LIS sync failed.');
    } finally {
      setSyncingTests(false);
    }
  }

  async function handleBookingStatusChange(bookingId, newStatus) {
    setActionError('');
    setActionMessage('');
    try {
      const updated = await updateAdminBookingStatus(bookingId, newStatus);
      setBookings((prev) =>
        prev.map((b) => (b.bookingId === bookingId ? updated : b))
      );
      setActionMessage(`Updated ${bookingId} status to ${newStatus}.`);
    } catch (err) {
      setActionError(err?.message || 'Failed to update booking status.');
    }
  }

  async function handleRetryLis(bookingId) {
    setActionError('');
    setActionMessage('');
    try {
      const res = await retryBookingLisSync(bookingId);
      if (res?.booking) {
        setBookings((prev) =>
          prev.map((b) => (b.bookingId === bookingId ? res.booking : b))
        );
      }
      if (res?.success) {
        setActionMessage(`Forwarded ${bookingId} to Main LIS Server successfully.`);
      } else {
        setActionError(res?.lisSyncError || 'Retry to Main LIS Server failed.');
      }
    } catch (err) {
      setActionError(err?.message || 'Retry failed.');
    }
  }

  async function handleEnquiryStatusChange(id, newStatus) {
    setActionError('');
    setActionMessage('');
    try {
      const updated = await updateAdminEnquiryStatus(id, newStatus);
      setEnquiries((prev) => prev.map((e) => (e._id === id ? updated : e)));
      setActionMessage(`Enquiry status updated to ${newStatus}.`);
    } catch (err) {
      setActionError(err?.message || 'Failed to update enquiry status.');
    }
  }

  function handleLogout() {
    clearAdminSession();
    navigate('/admin/login', { replace: true });
  }

  return (
    <>
      <SeoHead
        title="Admin Dashboard"
        description="Manage Home Collection bookings, LIS synchronization, and enquiries at J.M. Health Care."
        path="/admin/dashboard"
      />

      <section className="bg-canvas border-b border-line py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-crimson-700 mb-1">
              Staff Portal
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
              J.M. Health Care Admin Dashboard
            </h1>
            {syncStatus?.lastMessage && (
              <p className="mt-1 text-xs text-ink-muted">
                LIS Sync: {syncStatus.lastMessage}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleSyncNow}
              disabled={syncingTests}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-navy-900 text-white text-xs sm:text-sm font-semibold hover:bg-navy-800 disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>{syncingTests ? 'Syncing LIS Tests...' : 'Sync Tests from LIS'}</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-white border border-line-strong text-ink text-xs sm:text-sm font-semibold hover:bg-canvas cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </section>

      <section className="bg-white py-8 sm:py-10 min-h-[70vh]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Notices */}
          {actionMessage && (
            <div className="rounded-md bg-emerald-50 border border-emerald-200 px-4 py-3 flex items-center gap-2 text-sm text-emerald-900">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{actionMessage}</span>
            </div>
          )}
          {actionError && (
            <div
              role="alert"
              className="rounded-md bg-crimson-50 border border-crimson-100 px-4 py-3 flex items-center gap-2 text-sm text-crimson-800"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{actionError}</span>
            </div>
          )}

          {/* Stats Strip */}
          {stats && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-lg border border-line bg-canvas p-4">
                <p className="text-xs font-medium text-ink-subtle uppercase tracking-wide">
                  Total Bookings
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-navy-900">
                  {stats.totalBookings}
                </p>
              </div>
              <div className="rounded-lg border border-line bg-canvas p-4">
                <p className="text-xs font-medium text-ink-subtle uppercase tracking-wide">
                  Pending Pickups
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-crimson-700">
                  {stats.pendingBookings}
                </p>
              </div>
              <div className="rounded-lg border border-line bg-canvas p-4">
                <p className="text-xs font-medium text-ink-subtle uppercase tracking-wide">
                  Active LIS Tests
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-navy-900">
                  {stats.activeTests}
                </p>
              </div>
              <div className="rounded-lg border border-line bg-canvas p-4">
                <p className="text-xs font-medium text-ink-subtle uppercase tracking-wide">
                  New Enquiries
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-navy-900">
                  {stats.newEnquiries}
                </p>
              </div>
            </div>
          )}

          {/* Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
            <div className="inline-flex rounded-md border border-line-strong bg-canvas p-1 gap-1">
              <button
                type="button"
                onClick={() => setActiveTab('bookings')}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded text-sm font-semibold ${
                  activeTab === 'bookings'
                    ? 'bg-navy-900 text-white'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                <ClipboardList className="w-4 h-4" aria-hidden="true" />
                <span>Bookings ({bookings.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('enquiries')}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded text-sm font-semibold ${
                  activeTab === 'enquiries'
                    ? 'bg-navy-900 text-white'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                <MessageSquare className="w-4 h-4" aria-hidden="true" />
                <span>Enquiries ({enquiries.length})</span>
              </button>
            </div>

            {activeTab === 'bookings' && (
              <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                <select
                  aria-label="Filter bookings by status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-md border border-line-strong px-3 py-2 text-sm text-ink bg-white"
                >
                  <option value="all">All Statuses</option>
                  {BOOKING_STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <div className="relative flex-1 md:w-64">
                  <Search
                    className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search ID, name, mobile..."
                    className="w-full rounded-md border border-line-strong pl-9 pr-3 py-2 text-sm text-ink"
                  />
                </div>
              </div>
            )}
          </div>

          {loading ? (
            <div className="rounded-lg border border-line bg-canvas p-10 text-center text-sm text-ink-muted">
              Loading dashboard records...
            </div>
          ) : activeTab === 'bookings' ? (
            bookings.length === 0 ? (
              <div className="rounded-lg border border-line bg-canvas p-10 text-center text-sm text-ink-muted">
                No bookings found matching your current filter.
              </div>
            ) : (
              <div className="space-y-4">
                {bookings.map((b) => (
                  <article
                    key={b.bookingId}
                    className="rounded-lg border border-line bg-canvas p-5 space-y-4"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-line pb-3">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono text-sm font-bold text-navy-900">
                          {b.bookingId}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded border text-xs font-semibold ${getStatusBadgeClass(
                            b.status
                          )}`}
                        >
                          {b.status}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded border text-xs font-semibold ${getStatusBadgeClass(
                            b.lisSyncStatus
                          )}`}
                        >
                          LIS: {b.lisSyncStatus}
                        </span>
                        <span className="text-xs text-ink-subtle">
                          {b.collectionType} •{' '}
                          {new Date(b.createdAt).toLocaleString('en-IN')}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {b.lisSyncStatus !== 'synced' && (
                          <button
                            type="button"
                            onClick={() => handleRetryLis(b.bookingId)}
                            className="px-3 py-1.5 rounded bg-white border border-navy-900 text-navy-900 text-xs font-semibold hover:bg-navy-50"
                          >
                            Retry LIS Sync
                          </button>
                        )}
                        <select
                          aria-label={`Update status for ${b.bookingId}`}
                          value={b.status}
                          onChange={(e) =>
                            handleBookingStatusChange(b.bookingId, e.target.value)
                          }
                          className="rounded border border-line-strong bg-white px-2.5 py-1.5 text-xs font-semibold text-ink"
                        >
                          {BOOKING_STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="font-semibold text-ink">
                          {b.title} {b.fullName} ({b.age} {b.ageUnit}, {b.gender})
                        </p>
                        <p className="mt-1">
                          <a
                            href={`tel:+91${b.phone}`}
                            className="inline-flex items-center gap-1 font-medium text-navy-900 hover:underline"
                          >
                            <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{b.phone}</span>
                          </a>
                          {b.mobile2 && (
                            <span className="text-xs text-ink-muted">
                              {' '}
                              / Alt: {b.mobile2}
                            </span>
                          )}
                        </p>
                        {b.email && (
                          <p className="text-xs text-ink-muted mt-0.5">{b.email}</p>
                        )}
                        <p className="text-xs text-ink-muted mt-1">
                          Ref Dr: {b.referedDr || 'Self'}
                        </p>
                      </div>

                      <div className="text-xs sm:text-sm text-ink-muted space-y-1">
                        <p>
                          <strong className="text-ink">Schedule:</strong>{' '}
                          {b.preferredDate || '—'} • {b.timeSlotLabel || b.timeSlot || '—'}
                        </p>
                        <p>
                          <strong className="text-ink">Address:</strong>{' '}
                          {[b.address, b.locality, b.landmark, b.pincode]
                            .filter(Boolean)
                            .join(', ') || 'Center Visit'}
                        </p>
                        <p>
                          <strong className="text-ink">Payment:</strong> {b.paymentMode} •{' '}
                          <strong className="text-navy-900">
                            Total: {formatPrice(b.totalPrice)}
                          </strong>
                        </p>
                        {b.instructions && (
                          <p>
                            <strong className="text-ink">Note:</strong> {b.instructions}
                          </p>
                        )}
                      </div>

                      <div className="text-xs space-y-1.5">
                        <p className="font-semibold text-ink">Requested Tests</p>
                        {b.testsRequested?.length > 0 ? (
                          <ul className="space-y-1 text-ink-muted">
                            {b.testsRequested.map((t, idx) => (
                              <li key={t.testCode || idx}>
                                • {t.name} ({formatPrice(t.price)})
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-ink-muted">No catalog tests selected</p>
                        )}
                        {b.customTests && (
                          <p className="text-ink-muted">
                            <strong className="text-ink">Custom:</strong> {b.customTests}
                          </p>
                        )}
                        {b.prescriptionUrl && (
                          <a
                            href={b.prescriptionUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-navy-900 hover:underline pt-1"
                          >
                            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>View Prescription ({b.prescriptionExtension || 'File'})</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )
          ) : enquiries.length === 0 ? (
            <div className="rounded-lg border border-line bg-canvas p-10 text-center text-sm text-ink-muted">
              No enquiries received yet.
            </div>
          ) : (
            <div className="space-y-3">
              {enquiries.map((eq) => (
                <article
                  key={eq._id}
                  className="rounded-lg border border-line bg-canvas p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1 text-sm">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-ink">{eq.name}</span>
                      <span
                        className={`px-2 py-0.5 rounded border text-xs font-semibold ${getStatusBadgeClass(
                          eq.status
                        )}`}
                      >
                        {eq.status}
                      </span>
                      <span className="text-xs text-ink-subtle">
                        {new Date(eq.createdAt).toLocaleString('en-IN')}
                      </span>
                    </div>
                    <p className="text-xs text-ink-muted">
                      <a
                        href={`tel:+91${eq.phone}`}
                        className="font-semibold text-navy-900 hover:underline"
                      >
                        {eq.phone}
                      </a>
                      {eq.email ? ` • ${eq.email}` : ''}
                    </p>
                    <p className="text-ink pt-1">{eq.message}</p>
                  </div>

                  <select
                    aria-label={`Update enquiry status for ${eq.name}`}
                    value={eq.status}
                    onChange={(e) => handleEnquiryStatusChange(eq._id, e.target.value)}
                    className="shrink-0 rounded border border-line-strong bg-white px-3 py-1.5 text-xs font-semibold text-ink"
                  >
                    {ENQUIRY_STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
