import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Phone, CalendarCheck, Menu, X, Clock } from 'lucide-react';
import BrandMark from './BrandMark';
import { CLINIC } from '../config/clinic';

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/services', label: 'Tests & Packages' },
  { to: '/about', label: 'About Center' },
  { to: '/contact', label: 'Contact & Location' },
];

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-line">
      {/* Subtle letterhead-inspired top accent bar */}
      <div className="h-[3px] w-full bg-crimson-700" aria-hidden="true" />

      {/* Utility bar */}
      <div className="hidden md:block bg-navy-950 text-blue-50 text-xs">
        <div className="mx-auto max-w-7xl px-6 lg:px-8 h-9 flex items-center justify-between gap-4">
          <div className="flex items-center gap-5">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-blue-200" aria-hidden="true" />
              <span>
                Open Daily: {CLINIC.hours.morning} &amp; {CLINIC.hours.evening}
              </span>
            </span>
            <span className="text-blue-300" aria-hidden="true">
              |
            </span>
            <span>Home Collection: {CLINIC.hours.homeFasting} (Fasting) • Up to 7:00 PM</span>
          </div>
          <a
            href={CLINIC.phoneHref}
            className="inline-flex items-center gap-1.5 font-semibold text-white hover:underline whitespace-nowrap"
          >
            <Phone className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Call {CLINIC.phoneDisplay}</span>
          </a>
        </div>
      </div>

      {/* Main navigation */}
      <nav
        aria-label="Primary navigation"
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-[72px] sm:h-[78px] flex items-center justify-between gap-4"
      >
        <Link to="/" className="shrink-0" aria-label="J.M. Health Care home">
          <BrandMark />
        </Link>

        {/* Desktop links */}
        <ul className="hidden lg:flex items-center gap-7">
          {NAV_ITEMS.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `text-[14.5px] font-medium py-1 border-b-2 whitespace-nowrap ${
                    isActive
                      ? 'text-navy-900 border-navy-900 font-semibold'
                      : 'text-ink-muted border-transparent hover:text-navy-900 hover:border-line-strong'
                  }`
                }
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>

        {/* Desktop CTAs */}
        <div className="hidden sm:flex items-center gap-2.5 shrink-0">
          <a
            href={CLINIC.phoneHref}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-md border border-navy-900 text-navy-900 text-sm font-semibold hover:bg-navy-50 whitespace-nowrap"
          >
            <Phone className="w-4 h-4" aria-hidden="true" />
            <span className="hidden xl:inline">{CLINIC.phoneDisplay}</span>
            <span className="xl:hidden">Call Now</span>
          </a>
          <Link
            to="/book-home-collection"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800 whitespace-nowrap"
          >
            <CalendarCheck className="w-4 h-4" aria-hidden="true" />
            <span>Book Home Collection</span>
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-panel"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="lg:hidden inline-flex items-center justify-center p-2 rounded-md border border-line text-ink hover:bg-canvas"
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </nav>

      {/* Mobile drawer (instant show/hide, no animation) */}
      {menuOpen && (
        <div
          id="mobile-nav-panel"
          className="lg:hidden border-t border-line bg-white px-4 pt-3 pb-5"
        >
          <ul className="space-y-1">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `block px-3 py-2.5 rounded-md text-[15px] font-medium ${
                      isActive
                        ? 'bg-navy-50 text-navy-900 font-semibold'
                        : 'text-ink hover:bg-canvas'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="mt-4 pt-4 border-t border-line space-y-2.5">
            <Link
              to="/book-home-collection"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-md bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800"
            >
              <CalendarCheck className="w-4 h-4" aria-hidden="true" />
              <span>Book Home Collection</span>
            </Link>
            <a
              href={CLINIC.phoneHref}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-md border border-navy-900 text-navy-900 text-sm font-semibold hover:bg-navy-50"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              <span>Call {CLINIC.phoneDisplay}</span>
            </a>
            <p className="pt-1 text-xs text-ink-subtle text-center">
              Open daily: {CLINIC.hours.morning} &amp; {CLINIC.hours.evening}
            </p>
          </div>
        </div>
      )}
    </header>
  );
}
