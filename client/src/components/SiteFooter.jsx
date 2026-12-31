import { Link } from 'react-router-dom';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  MessageCircle,
  ExternalLink,
  CalendarCheck,
  Navigation,
  ShieldCheck,
  Star,
  ArrowRight,
} from 'lucide-react';
import BrandMark from './BrandMark';
import { CLINIC, buildWhatsAppHref } from '../config/clinic';

export default function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-navy-950 text-blue-50 border-t-4 border-crimson-700">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Bar: Identity + Instant Patient Actions */}
        <div className="py-8 border-b border-white/15 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
            <Link to="/" className="inline-block shrink-0">
              <BrandMark inverse compact />
            </Link>

            <div className="inline-flex items-center gap-3 bg-white rounded-md px-3 py-1.5 self-start sm:self-auto">
              <img
                src="/images/iso-9001.png"
                alt="ISO 9001:2015 Certified"
                className="h-8 w-auto object-contain"
              />
              <div className="border-l border-line pl-2.5 text-[11px] leading-tight text-ink">
                <p className="font-bold text-navy-900">ISO 9001:2015</p>
                <p className="text-ink-muted">Authorized Thyrocare • NABL</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/book-home-collection"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-white text-navy-900 text-xs sm:text-sm font-semibold hover:bg-navy-50 whitespace-nowrap"
            >
              <CalendarCheck className="w-4 h-4" aria-hidden="true" />
              <span>Book Home Collection</span>
            </Link>
            <a
              href={CLINIC.phoneHref}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-white/35 text-white text-xs sm:text-sm font-semibold hover:bg-white/10 whitespace-nowrap"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              <span>Call {CLINIC.phoneDisplay}</span>
            </a>
            <a
              href={buildWhatsAppHref()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-whatsapp text-white text-xs sm:text-sm font-semibold hover:bg-whatsapp-hover whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
            <a
              href={CLINIC.links.googleMaps}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-md border border-white/20 text-blue-100 text-xs sm:text-sm font-medium hover:text-white hover:bg-white/10 whitespace-nowrap"
            >
              <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Directions</span>
            </a>
          </div>
        </div>

        {/* Main Footer Grid */}
        <div className="py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Column 1: Address, Hours & Contact (5 cols) */}
          <div className="lg:col-span-5 space-y-5">
            <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-blue-200">
              Diagnostic Center &amp; Timings
            </h2>

            <div className="space-y-3 text-sm text-blue-100/90">
              <div className="flex items-start gap-3">
                <MapPin
                  className="w-4 h-4 text-blue-200 shrink-0 mt-1"
                  aria-hidden="true"
                />
                <address className="not-italic leading-relaxed">
                  <span className="font-semibold text-white block">
                    {CLINIC.address.officialLine}
                  </span>
                  <span>{CLINIC.address.cityDistrictPin}</span>
                  <span className="block text-xs text-blue-200/80 mt-0.5">
                    {CLINIC.address.landmarkLine}
                  </span>
                </address>
              </div>

              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-blue-200 shrink-0" aria-hidden="true" />
                <a
                  href={CLINIC.emailHref}
                  className="text-white hover:underline break-all"
                >
                  {CLINIC.email}
                </a>
              </div>
            </div>

            <div className="rounded-md bg-white/[0.06] border border-white/10 p-4 space-y-2 text-xs sm:text-[13px]">
              <div className="flex items-center gap-2 font-semibold text-white">
                <Clock className="w-4 h-4 text-blue-200 shrink-0" aria-hidden="true" />
                <span>Opening Hours (Monday – Sunday)</span>
              </div>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-blue-100/90 pt-1">
                <div>
                  <dt className="text-[11px] text-blue-200/80">Center Hours</dt>
                  <dd className="font-medium text-white">
                    7:00 AM – 1:00 PM &amp; 4:00 PM – 8:30 PM
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-blue-200/80">Home Sample Pickup</dt>
                  <dd className="font-medium text-white">
                    6:30 AM – 11:00 AM (Fasting) • Up to 7 PM
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Column 2: Navigation & Live Directory (4 cols) */}
          <div className="lg:col-span-4 grid grid-cols-2 gap-8">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-blue-200 mb-4">
                Patient Links
              </h2>
              <ul className="space-y-2.5 text-sm text-blue-100/90">
                <li>
                  <Link to="/" className="hover:text-white hover:underline">
                    Home
                  </Link>
                </li>
                <li>
                  <Link
                    to="/book-home-collection"
                    className="font-semibold text-white hover:underline"
                  >
                    Book Home Visit
                  </Link>
                </li>
                <li>
                  <Link to="/services" className="hover:text-white hover:underline">
                    Tests &amp; Prices
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="hover:text-white hover:underline">
                    About Center
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-white hover:underline">
                    Contact &amp; FAQ
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-blue-200 mb-4">
                Lab Directory
              </h2>
              <ul className="space-y-2.5 text-sm text-blue-100/90">
                <li>
                  <Link
                    to="/services?type=Package"
                    className="hover:text-white hover:underline"
                  >
                    Health Packages
                  </Link>
                </li>
                <li>
                  <Link
                    to="/services?type=Profile"
                    className="hover:text-white hover:underline"
                  >
                    Test Profiles
                  </Link>
                </li>
                <li>
                  <Link
                    to="/services?category=Haematology"
                    className="hover:text-white hover:underline"
                  >
                    Haematology
                  </Link>
                </li>
                <li>
                  <Link
                    to="/services?category=Biochemistry"
                    className="hover:text-white hover:underline"
                  >
                    Biochemistry
                  </Link>
                </li>
                <li>
                  <Link
                    to="/services?category=Serology"
                    className="hover:text-white hover:underline"
                  >
                    Serology
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Column 3: Verified Reviews, Socials & Staff Portal (3 cols) */}
          <div className="lg:col-span-3 space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-blue-200">
              Patient Trust &amp; Portal
            </h2>

            <div className="rounded-md bg-white/[0.06] border border-white/10 p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className="w-3.5 h-3.5 fill-amber-400 text-amber-400"
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <span className="text-xs font-bold text-white">
                  {CLINIC.rating.score} / {CLINIC.rating.max}
                </span>
              </div>
              <p className="text-xs text-blue-100/90">
                Rated across {CLINIC.rating.reviewCount}+ verified patient reviews on
                Google &amp; Justdial.
              </p>
              <div className="pt-1 flex flex-wrap gap-x-3 gap-y-1.5 text-xs">
                <a
                  href={CLINIC.links.googleReviews}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-white hover:underline"
                >
                  Google
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
                <a
                  href={CLINIC.links.justdial}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-white hover:underline"
                >
                  Justdial
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
                <a
                  href={CLINIC.links.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-white hover:underline"
                >
                  Facebook
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
                <a
                  href={CLINIC.links.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-white hover:underline"
                >
                  Instagram
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </div>
            </div>

            <Link
              to="/admin/login"
              className="flex items-center justify-between gap-3 rounded-md bg-white/[0.08] border border-white/15 px-4 py-3 text-sm font-semibold text-white hover:bg-white/[0.14]"
            >
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-blue-200" aria-hidden="true" />
                <span>Admin Portal</span>
              </span>
              <ArrowRight className="w-4 h-4 text-blue-200" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Bottom Legal & Letterhead Disclaimer */}
        <div className="py-6 border-t border-white/15 space-y-2.5 text-xs text-blue-200/80">
          <p className="leading-relaxed">
            <strong className="text-blue-100 font-medium">Clinical Note:</strong>{' '}
            {CLINIC.disclaimer}
          </p>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
            <p>
              &copy; {year} {CLINIC.brandName} ({CLINIC.brandTagline}), Paschim
              Medinipur.
            </p>
            <p>
              Payments Accepted: UPI / Google Pay • Debit &amp; Credit Cards • Cash
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
