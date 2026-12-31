import { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Phone,
  CalendarCheck,
  Search,
  Info,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import SeoHead from '../components/SeoHead';
import CallCtaBand from '../components/CallCtaBand';
import { CLINIC } from '../config/clinic';
import {
  fetchTests,
  fetchTestCategories,
  buildBookTestHref,
  formatPrice,
} from '../services/bookingApi';

const LIS_TYPES = [
  { id: 'all', label: 'All Items' },
  { id: 'Test', label: 'Individual Tests' },
  { id: 'Profile', label: 'Profiles' },
  { id: 'Package', label: 'Packages' },
  { id: 'Template', label: 'Templates' },
];

function getTypeBadgeClass(type) {
  switch (type) {
    case 'Package':
      return 'bg-crimson-50 text-crimson-800 border-crimson-100';
    case 'Profile':
      return 'bg-navy-50 text-navy-900 border-navy-100';
    case 'Template':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    default:
      return 'bg-white text-navy-900 border-line';
  }
}

export default function ServicesPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [lisTests, setLisTests] = useState([]);
  const [lisCategories, setLisCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(
    () => searchParams.get('category') || 'all'
  );
  const [selectedType, setSelectedType] = useState(
    () => searchParams.get('type') || 'all'
  );
  const [searchQuery, setSearchQuery] = useState(
    () => searchParams.get('search') || ''
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const paramCat = searchParams.get('category') || 'all';
    const paramType = searchParams.get('type') || 'all';
    const paramSearch = searchParams.get('search') || '';
    setSelectedCategory(paramCat);
    setSelectedType(paramType);
    setSearchQuery(paramSearch);
  }, [searchParams]);

  async function loadCatalog() {
    setLoading(true);
    setError('');
    try {
      const [cats, tests] = await Promise.all([
        fetchTestCategories(),
        fetchTests({ limit: 1500 }),
      ]);
      setLisCategories(cats);
      setLisTests(tests);
    } catch {
      setError(
        `Unable to load the live test directory right now. Please call ${CLINIC.phoneDisplay} for test prices and home sample collection.`
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCatalog();
  }, []);

  const typeCounts = useMemo(() => {
    const counts = { all: lisTests.length, Package: 0, Profile: 0, Test: 0, Template: 0 };
    for (const item of lisTests) {
      const t = item.type || 'Test';
      if (t in counts) counts[t] += 1;
    }
    return counts;
  }, [lisTests]);

  const filteredTests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return lisTests
      .filter((test) => {
        const matchesCategory =
          selectedCategory === 'all' ||
          String(test.category || '').toLowerCase() === selectedCategory.toLowerCase();
        const matchesType =
          selectedType === 'all' ||
          String(test.type || '').toLowerCase() === selectedType.toLowerCase();
        const matchesSearch =
          !q ||
          String(test.name || '').toLowerCase().includes(q) ||
          String(test.testCode || '').toLowerCase().includes(q) ||
          String(test.category || '').toLowerCase().includes(q) ||
          String(test.deptName || '').toLowerCase().includes(q);
        return matchesCategory && matchesType && matchesSearch;
      })
      .sort((a, b) => {
        const aPriced = Number(a.price) > 0 ? 1 : 0;
        const bPriced = Number(b.price) > 0 ? 1 : 0;
        if (aPriced !== bPriced) return bPriced - aPriced;
        return String(a.name || '').localeCompare(String(b.name || ''));
      });
  }, [lisTests, selectedCategory, selectedType, searchQuery]);

  function resetFilters() {
    setSelectedCategory('all');
    setSelectedType('all');
    setSearchQuery('');
    setSearchParams({});
  }

  return (
    <>
      <SeoHead
        title="Tests, Packages & Live Pricing"
        description="Browse live diagnostic tests, profiles, and health packages with real-time pricing synced from our Main LIS Server at J.M. Health Care, Midnapore. Book home sample collection or call 093326 79605."
        path="/services"
      />

      {/* Page Header */}
      <section className="bg-canvas border-b border-line py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-crimson-700 mb-2">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Live Main LIS Laboratory Catalog</span>
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink tracking-tight">
              Tests, Packages &amp; Live Pricing
            </h1>
            <p className="mt-3 text-base text-ink-muted leading-relaxed">
              Browse every diagnostic test, profile, and health package synced directly
              from our Main LIS Server with live pricing. Book doorstep home collection in
              Midnapore or visit our center.
            </p>

            <div className="mt-6 rounded-md bg-navy-50 border border-navy-100 px-4 py-3 flex items-start gap-3 text-sm text-navy-900">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-navy-900" aria-hidden="true" />
              <p>
                Prices shown below are synced from our Main LIS laboratory server. For
                tests marked <strong>On Enquiry</strong> or custom doctor prescriptions,{' '}
                <a
                  href={CLINIC.phoneHref}
                  className="font-semibold underline hover:text-navy-800"
                >
                  call {CLINIC.phoneDisplay}
                </a>{' '}
                for an immediate quote.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Live LIS Directory */}
      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(9)].map((_, i) => (
                <div
                  key={i}
                  className="rounded-lg border border-line bg-canvas p-5 space-y-3"
                >
                  <div className="h-4 w-20 rounded bg-line" />
                  <div className="h-5 w-4/5 rounded bg-line" />
                  <div className="h-3.5 w-1/2 rounded bg-line" />
                  <div className="pt-3 border-t border-line flex gap-2">
                    <div className="h-9 flex-1 rounded bg-line" />
                    <div className="h-9 w-20 rounded bg-line" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="rounded-lg border border-line bg-canvas p-8 sm:p-10 text-center space-y-4">
              <p className="text-sm sm:text-base text-ink max-w-xl mx-auto">{error}</p>
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={loadCatalog}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-line-strong bg-white text-sm font-semibold text-ink hover:bg-canvas"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Try Again</span>
                </button>
                <a
                  href={CLINIC.phoneHref}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800"
                >
                  <Phone className="w-4 h-4" aria-hidden="true" />
                  <span>Call {CLINIC.phoneDisplay}</span>
                </a>
                <Link
                  to="/book-home-collection"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-navy-900 text-navy-900 text-sm font-semibold bg-white hover:bg-navy-50"
                >
                  <CalendarCheck className="w-4 h-4" aria-hidden="true" />
                  <span>Book Home Collection</span>
                </Link>
              </div>
            </div>
          ) : lisTests.length === 0 ? (
            <div className="rounded-lg border border-line bg-canvas p-8 sm:p-10 text-center space-y-4">
              <p className="font-semibold text-ink">
                No tests are currently synced in the database.
              </p>
              <p className="text-sm text-ink-muted max-w-xl mx-auto">
                Our Main LIS test catalog will appear automatically once synchronized. You
                can still submit a Home Collection booking with test names or upload your
                prescription, or call {CLINIC.phoneDisplay}.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <Link
                  to="/book-home-collection"
                  className="px-5 py-2.5 rounded-md bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800"
                >
                  Book Home Collection
                </Link>
                <a
                  href={CLINIC.phoneHref}
                  className="px-5 py-2.5 rounded-md border border-navy-900 text-navy-900 text-sm font-semibold bg-white hover:bg-navy-50"
                >
                  Call {CLINIC.phoneDisplay}
                </a>
              </div>
            </div>
          ) : (
            <>
              {/* Filter Bar */}
              <div className="space-y-5 pb-7 border-b border-line">
                {/* Type Tabs */}
                <div
                  className="flex flex-wrap gap-2"
                  role="tablist"
                  aria-label="Filter by test type"
                >
                  {LIS_TYPES.map((t) => {
                    const isSelected =
                      selectedType.toLowerCase() === t.id.toLowerCase();
                    const count = typeCounts[t.id] ?? 0;
                    if (t.id !== 'all' && count === 0) return null;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => setSelectedType(t.id)}
                        className={`px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium border ${
                          isSelected
                            ? 'bg-navy-900 text-white border-navy-900'
                            : 'bg-white text-ink-muted border-line hover:border-navy-900 hover:text-navy-900'
                        }`}
                      >
                        {t.label} ({count})
                      </button>
                    );
                  })}
                </div>

                {/* Department Select + Search */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                  <div>
                    <label
                      htmlFor="lis-cat"
                      className="block text-xs font-semibold text-ink-subtle mb-1.5"
                    >
                      Department / Category
                    </label>
                    <select
                      id="lis-cat"
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="w-full md:w-72 rounded-md border border-line-strong px-3.5 py-2.5 text-sm text-ink bg-white focus:border-navy-900"
                    >
                      <option value="all">All Categories ({lisTests.length})</option>
                      {lisCategories.map((cat) => (
                        <option key={cat.name} value={cat.name}>
                          {cat.name} ({cat.count})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="relative w-full md:w-80">
                    <label
                      htmlFor="lis-search"
                      className="block text-xs font-semibold text-ink-subtle mb-1.5"
                    >
                      Search Tests or Packages
                    </label>
                    <div className="relative">
                      <Search
                        className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        id="lis-search"
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="e.g. CBC, Thyroid, HbA1c, Lipid..."
                        className="w-full pl-9 pr-3 py-2.5 rounded-md border border-line-strong text-sm text-ink placeholder:text-ink-subtle focus:border-navy-900"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Count & Reset */}
              <div className="mt-5 mb-5 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-ink-subtle">
                <span>
                  Showing {filteredTests.length} of {lisTests.length} laboratory
                  investigations
                </span>
                {(selectedCategory !== 'all' ||
                  selectedType !== 'all' ||
                  searchQuery.trim()) && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-navy-900 font-semibold hover:underline"
                  >
                    Clear All Filters
                  </button>
                )}
              </div>

              {/* Grid */}
              {filteredTests.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredTests.map((test) => {
                    const hasPrice = Number(test.price) > 0;
                    return (
                      <article
                        key={test.testCode}
                        className="rounded-lg border border-line bg-canvas p-5 flex flex-col justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`inline-block px-2.5 py-0.5 rounded border text-[11px] font-semibold uppercase tracking-wide ${getTypeBadgeClass(
                                  test.type
                                )}`}
                              >
                                {test.type}
                              </span>
                              <span className="text-[11px] font-mono text-ink-subtle">
                                {test.testCode}
                              </span>
                            </div>
                            <span
                              className={`shrink-0 px-2.5 py-1 rounded text-xs font-bold ${
                                hasPrice
                                  ? 'bg-navy-50 text-navy-900 border border-navy-100'
                                  : 'bg-white text-ink-muted border border-line'
                              }`}
                            >
                              {formatPrice(test.price)}
                            </span>
                          </div>
                          <h2 className="mt-3 text-[15px] font-semibold text-ink leading-snug">
                            {test.name}
                          </h2>
                          <p className="mt-1 text-xs text-ink-muted">
                            {test.category || 'General Pathology'}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-line flex items-center gap-2">
                          <Link
                            to={buildBookTestHref(test)}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-md bg-navy-900 text-white text-xs sm:text-sm font-semibold hover:bg-navy-800 whitespace-nowrap"
                          >
                            <CalendarCheck className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Book Home Visit</span>
                          </Link>
                          <a
                            href={CLINIC.phoneHref}
                            aria-label={`Call to enquire about ${test.name}`}
                            className="inline-flex items-center justify-center gap-1 px-3 py-2.5 rounded-md bg-white border border-line-strong text-navy-900 text-xs sm:text-sm font-semibold hover:bg-navy-50 whitespace-nowrap"
                          >
                            <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Call</span>
                          </a>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-lg border border-line bg-canvas p-10 text-center space-y-3">
                  <p className="font-semibold text-ink">
                    No matching investigations found.
                  </p>
                  <p className="text-sm text-ink-muted">
                    Try clearing your filters or call{' '}
                    <a
                      href={CLINIC.phoneHref}
                      className="font-semibold text-navy-900 underline"
                    >
                      {CLINIC.phoneDisplay}
                    </a>{' '}
                    to confirm any specific test.
                  </p>
                  <div className="pt-1 flex justify-center gap-3">
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="px-4 py-2 rounded-md border border-line-strong bg-white text-sm font-semibold text-ink hover:bg-canvas"
                    >
                      Reset Filters
                    </button>
                    <Link
                      to="/book-home-collection"
                      className="px-4 py-2 rounded-md bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800"
                    >
                      Book Home Collection
                    </Link>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Pre-Test Preparation Notes */}
      <section className="bg-canvas border-t border-line py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-semibold text-ink mb-6">
            Preparation Guidelines Before Your Sample Collection
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-lg border border-line bg-white p-5">
              <h3 className="text-base font-semibold text-ink mb-2">
                Fasting Tests (6:30 AM – 11:00 AM)
              </h3>
              <p className="text-sm text-ink-muted leading-relaxed">
                For preventive full-body packages, fasting blood sugar, and lipid
                profiles, fast for 10–12 hours overnight. Plain drinking water is
                permitted; avoid tea, coffee, milk, or juice before collection.
              </p>
            </div>
            <div className="rounded-lg border border-line bg-white p-5">
              <h3 className="text-base font-semibold text-ink mb-2">
                Non-Fasting Tests (Up to 7:00 PM)
              </h3>
              <p className="text-sm text-ink-muted leading-relaxed">
                Tests such as HbA1c, fever panels, CBC, Vitamin D/B12, and routine thyroid
                screens generally do not require fasting and can be scheduled throughout the
                day up to 7:00 PM.
              </p>
            </div>
            <div className="rounded-lg border border-line bg-white p-5">
              <h3 className="text-base font-semibold text-ink mb-2">
                Medications &amp; Clinical Notes
              </h3>
              <p className="text-sm text-ink-muted leading-relaxed">
                Continue regular morning medicines unless your doctor advises otherwise.
                Share any ongoing medication with our team when booking so preparation is
                accurate.
              </p>
            </div>
          </div>
        </div>
      </section>

      <CallCtaBand />
    </>
  );
}
